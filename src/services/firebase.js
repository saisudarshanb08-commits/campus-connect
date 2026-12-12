import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  getIdToken,
  getIdTokenResult,
  sendEmailVerification,
  reload,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  query,
  orderBy,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getSeedReports, getSeedClaims } from './seedData';

export const ADMIN_EMAIL = 'saisudarshanb08@gmail.com';
export const ADMIN_NAME = 'Sai Sudarshan B';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isValidApiKeyFormat = /^AIza[0-9A-Za-z_-]{35}$/.test(
  (firebaseConfig.apiKey || '').trim()
);

if (firebaseConfig.apiKey && !isValidApiKeyFormat) {
  console.warn(
    '[Campus Connect] VITE_FIREBASE_API_KEY is malformed. Firebase authentication is unavailable until a valid Firebase web API key is provided.'
  );
}

export const isFirebaseConfigured = Boolean(
  isValidApiKeyFormat &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app = null;
let auth = null;
let db = null;
let functions = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  functions = getFunctions(app);
}

// === LocalStorage Fallback Keys ===
const LS_KEYS = {
  REPORTS: 'cc_reports',
  CLAIMS: 'cc_claims',
};

function isValidCollegeId(value) {
  return /^[A-Z0-9][A-Z0-9-]{3,19}$/.test(value);
}

const localListeners = {
  reports: new Set(),
  claims: new Set(),
};

function notifyLocal(channel, payload) {
  localListeners[channel].forEach((cb) => cb(payload));
}

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureLocalSeed() {
  if (!localStorage.getItem(LS_KEYS.REPORTS)) {
    writeLS(LS_KEYS.REPORTS, getSeedReports());
  }
  if (!localStorage.getItem(LS_KEYS.CLAIMS)) {
    writeLS(LS_KEYS.CLAIMS, getSeedClaims());
  }
}

// === Auth API ===

function requireFirebaseAuth() {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* settings to .env.');
  }
}

function profileForAuthUser(fbUser, profile = {}) {
  const isAdmin = fbUser.email?.toLowerCase() === ADMIN_EMAIL;
  const role = isAdmin
    ? 'Admin'
    : profile.role === 'Faculty'
      ? 'Faculty'
      : 'Student';

  return {
    ...profile,
    uid: fbUser.uid,
    email: fbUser.email || '',
    fullName: isAdmin ? ADMIN_NAME : profile.fullName || fbUser.displayName || '',
    role,
    collegeId: profile.collegeId || profile.usn || '',
    usn: profile.usn || profile.collegeId || '',
    department: profile.department || '',
    verified: fbUser.emailVerified,
  };
}

async function getOrCreateProfile(fbUser) {
  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);
  const profile = profileForAuthUser(fbUser, snap.exists() ? snap.data() : {});
  const { email, fullName, role, verified } = profile;
  const profileData = { uid: fbUser.uid, email, role, verified };
  if (fullName) profileData.fullName = fullName;
  if (profile.collegeId) profileData.collegeId = profile.collegeId;
  if (profile.usn) profileData.usn = profile.usn;
  if (profile.department) profileData.department = profile.department;
  await setDoc(
    userRef,
    {
      ...profileData,
      ...(snap.exists() ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true }
  );
  const latest = await getDoc(userRef);
  return profileForAuthUser(fbUser, latest.data() || profile);
}

export function onAuthChange(callback, onError = (error) => console.error(error)) {
  if (isFirebaseConfigured && auth && db) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        callback(null);
        return;
      }
      try {
        const profile = await getOrCreateProfile(fbUser);
        const token = await getIdTokenResult(fbUser);
        const adminOtpExpiresAt = Number(token.claims.adminOtpExpiresAt || 0);
        callback({
          ...profile,
          adminOtpVerified:
            profile.role === 'Admin' &&
            token.claims.adminOtpVerified === true &&
            token.claims.adminOtpAuthTime === token.claims.auth_time &&
            adminOtpExpiresAt > Date.now() / 1000,
          adminOtpExpiresAt,
        });
      } catch (error) {
        console.error('[Campus Connect] Failed to load the authenticated profile.', error);
        onError(error);
        callback(null);
      }
    });
  }
  callback(null);
  return () => {};
}

export async function registerUser({
  fullName,
  collegeId,
  email,
  password,
  department,
  role,
}) {
  requireFirebaseAuth();
  const normalizedEmail = email.trim().toLowerCase();
  const isAdmin = normalizedEmail === ADMIN_EMAIL;
  const normalizedUsn = collegeId.trim().toUpperCase();
  if (!isAdmin && (!fullName.trim() || !department?.trim())) {
    throw new Error('Full name and department are required.');
  }
  if (!isAdmin && !isValidCollegeId(normalizedUsn)) {
    throw new Error('Enter a valid College USN / Student ID (4–20 letters, numbers, or hyphens).');
  }
  if (password.length < 8) {
    throw new Error('Your password must be at least 8 characters long.');
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error('Use a password with at least one uppercase letter, one lowercase letter, and one number.');
  }
  const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
  const profile = {
    uid: cred.user.uid,
    fullName: isAdmin ? ADMIN_NAME : fullName.trim(),
    collegeId: isAdmin ? '' : normalizedUsn,
    usn: isAdmin ? '' : normalizedUsn,
    email: normalizedEmail,
    department: isAdmin ? 'Campus Administration' : department,
    role: isAdmin ? 'Admin' : role === 'Faculty' ? 'Faculty' : 'Student',
    verified: false,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', cred.user.uid), profile);
  await sendEmailVerification(cred.user);
  return profile;
}

export async function loginUser({ email, password }) {
  requireFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  await reload(cred.user);
  await getIdToken(cred.user, true);
  return getOrCreateProfile(cred.user);
}

export async function loginWithGoogle() {
  requireFirebaseAuth();
  const credential = await signInWithPopup(auth, new GoogleAuthProvider());
  return getOrCreateProfile(credential.user);
}

export async function refreshEmailVerification() {
  requireFirebaseAuth();
  if (!auth.currentUser) throw new Error('Please sign in again to continue.');
  await reload(auth.currentUser);
  await getIdToken(auth.currentUser, true);
  return getOrCreateProfile(auth.currentUser);
}

export async function resendVerificationEmail() {
  requireFirebaseAuth();
  if (!auth.currentUser) throw new Error('Please sign in again to resend the verification email.');
  await sendEmailVerification(auth.currentUser);
}

export async function completeStudentProfile({ fullName, usn, department }) {
  requireFirebaseAuth();
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('Please sign in again to complete your student profile.');
  if (!fullName.trim()) throw new Error('Full name is required.');
  const normalizedUsn = usn.trim().toUpperCase();
  if (!isValidCollegeId(normalizedUsn)) {
    throw new Error('Enter a valid College USN / Student ID (4–20 letters, numbers, or hyphens).');
  }
  await updateDoc(doc(db, 'users', currentUser.uid), {
    fullName: fullName.trim(),
    collegeId: normalizedUsn,
    usn: normalizedUsn,
    department,
  });
  return getOrCreateProfile(currentUser);
}

function hasEmailJsConfig() {
  return Boolean(
    import.meta.env.VITE_EMAILJS_SERVICE_ID &&
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID &&
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
  );
}

async function sendAdminEmailLink() {
  const challenge = await httpsCallable(functions, 'beginAdminEmailLink')({});
  try {
    await sendSignInLinkToEmail(auth, ADMIN_EMAIL, {
      url: window.location.origin,
      handleCodeInApp: true,
    });
  } catch (error) {
    await httpsCallable(functions, 'cancelAdminEmailLink')({});
    throw error;
  }
  window.sessionStorage.setItem('cc_admin_email_link', ADMIN_EMAIL);
  return { method: 'email-link', expiresAt: challenge.data.expiresAt };
}

export async function requestAdminVerification(email) {
  requireFirebaseAuth();
  if (email?.toLowerCase() !== ADMIN_EMAIL || auth.currentUser?.email?.toLowerCase() !== ADMIN_EMAIL) {
    throw new Error('Admin verification is only available to the authorized administrator.');
  }

  if (hasEmailJsConfig()) {
    try {
      const response = await httpsCallable(functions, 'requestAdminOtp')({
        serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
        templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      });
      return { method: 'otp', expiresAt: response.data.expiresAt };
    } catch (otpError) {
      try {
        return {
          ...(await sendAdminEmailLink()),
          fallbackReason: `Email OTP could not be sent (${otpError.message}). A Firebase email link was requested instead.`,
        };
      } catch (linkError) {
        throw new Error(
          `OTP delivery failed: ${otpError.message}. Firebase email-link fallback failed: ${linkError.message}`
        );
      }
    }
  }

  return sendAdminEmailLink();
}

export async function verifyAdminOtp(email, enteredCode) {
  requireFirebaseAuth();
  if (email?.toLowerCase() !== ADMIN_EMAIL || auth.currentUser?.email?.toLowerCase() !== ADMIN_EMAIL) {
    throw new Error('Admin verification is only available to the authorized administrator.');
  }
  const response = await httpsCallable(functions, 'verifyAdminOtp')({ code: enteredCode });
  await getIdToken(auth.currentUser, true);
  return response.data;
}

export function isAdminEmailLink() {
  return Boolean(auth && isSignInWithEmailLink(auth, window.location.href));
}

export async function completeAdminEmailLink(email) {
  requireFirebaseAuth();
  if (!isSignInWithEmailLink(auth, window.location.href)) {
    throw new Error('Open the verification link in this browser before continuing.');
  }
  const normalizedEmail = (email || window.sessionStorage.getItem('cc_admin_email_link') || '').trim().toLowerCase();
  if (normalizedEmail !== ADMIN_EMAIL) {
    throw new Error('Enter the authorized admin email address to complete verification.');
  }
  const credential = await signInWithEmailLink(auth, normalizedEmail, window.location.href);
  if (credential.user.email?.toLowerCase() !== ADMIN_EMAIL) {
    throw new Error('The email link does not belong to the authorized administrator.');
  }
  const response = await httpsCallable(functions, 'verifyAdminEmailLink')({});
  await getIdToken(credential.user, true);
  window.sessionStorage.removeItem('cc_admin_email_link');
  window.history.replaceState({}, document.title, window.location.pathname);
  const profile = await getOrCreateProfile(credential.user);
  return { ...profile, adminOtpVerified: true, adminOtpExpiresAt: response.data.expiresAt };
}

export async function logoutUser() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }
}

// === Reports API ===

export function subscribeReports(callback, onError = () => {}) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'items'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(items);
    }, (error) => {
      console.error('[Campus Connect] Failed to subscribe to campus items.', error);
      onError(error);
    });
  }

  ensureLocalSeed();
  localListeners.reports.add(callback);
  callback(readLS(LS_KEYS.REPORTS, []));
  return () => localListeners.reports.delete(callback);
}

function generateReportId(type, existingReports) {
  const prefix = type === 'Lost' ? 'L' : 'F';
  const base = type === 'Lost' ? 100 : 200;
  const nums = existingReports
    .filter((r) => r.id?.startsWith(`${prefix}-`))
    .map((r) => parseInt(r.id.split('-')[1], 10))
    .filter((n) => !Number.isNaN(n));
  const nextNum = nums.length ? Math.max(...nums, base) + 1 : base + 1;
  return `${prefix}-${nextNum}`;
}

export async function createReport(reportData) {
  requireFirebaseAuth();
  if (!auth.currentUser?.emailVerified) {
    throw new Error('Verify your email address before creating a report.');
  }
  const profileSnap = await getDoc(doc(db, 'users', auth.currentUser.uid));
  if (!profileSnap.exists() || profileSnap.data().verified !== true) {
    throw new Error('A verified Firestore profile is required to create a report.');
  }
  const profile = profileSnap.data();
  const prefix = reportData.type === 'Lost' ? 'L' : 'F';
  const id = `${prefix}-${Math.floor(100 + Math.random() * 900)}-${Date.now().toString().slice(-3)}`;
  const record = {
    ...reportData,
    id,
    status: reportData.status || 'Open',
    reporterUid: auth.currentUser.uid,
    reporterEmail: auth.currentUser.email,
    reportedBy: profile.fullName,
    reporterId: profile.usn,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'items', id), record);
  return record;
}

export async function updateReportStatus(reportId, status, extraFields = {}) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'items', reportId), { status, ...extraFields });
    return;
  }

  const reports = readLS(LS_KEYS.REPORTS, []);
  const updated = reports.map((r) =>
    r.id === reportId ? { ...r, status, ...extraFields } : r
  );
  writeLS(LS_KEYS.REPORTS, updated);
  notifyLocal('reports', updated);
}

export async function deleteReport(reportId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'items', reportId));
    return;
  }

  const reports = readLS(LS_KEYS.REPORTS, []);
  const updated = reports.filter((r) => r.id !== reportId);
  writeLS(LS_KEYS.REPORTS, updated);
  notifyLocal('reports', updated);
}

// === Claims API ===

export function subscribeClaims(callback, user, onError = () => {}) {
  if (isFirebaseConfigured && db) {
    if (user?.role === 'Admin' && !user.adminOtpVerified) {
      callback([]);
      return () => {};
    }
    const q = user?.role === 'Admin'
      ? query(collection(db, 'claims'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'claims'), where('claimantUid', '==', user?.uid));
    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((left, right) => (right.createdAt?.toMillis?.() || 0) - (left.createdAt?.toMillis?.() || 0));
      callback(items);
    }, (error) => {
      console.error('[Campus Connect] Failed to subscribe to claims.', error);
      onError(error);
    });
  }

  ensureLocalSeed();
  localListeners.claims.add(callback);
  callback(readLS(LS_KEYS.CLAIMS, []));
  return () => localListeners.claims.delete(callback);
}

export async function createClaim(claimData) {
  requireFirebaseAuth();
  if (!auth.currentUser?.emailVerified) {
    throw new Error('Verify your email address before submitting a claim.');
  }
  if (!claimData.foundReportId || !claimData.verificationProof?.trim() || claimData.verificationProof.trim().length < 20) {
    throw new Error('Add private identifying proof that is at least 20 characters long.');
  }
  if (!claimData.dateLost || !claimData.timeLost) {
    throw new Error('Enter the date and approximate time the item was lost.');
  }
  if (!claimData.claimantUsn) throw new Error('Your verified student ID is missing from your profile.');
  const itemSnap = await getDoc(doc(db, 'items', claimData.foundReportId));
  if (!itemSnap.exists()) throw new Error('This found item is no longer available.');
  if (itemSnap.data().reporterUid === auth.currentUser.uid) {
    throw new Error('You cannot claim an item that you reported yourself.');
  }
  if (!['Open', 'Potential Match'].includes(itemSnap.data().status)) {
    throw new Error('This item is no longer available for claims.');
  }
  const id = `CLM-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 1000)}`;
  const record = {
    ...claimData,
    id,
    status: 'Pending',
    rejectionReason: '',
    claimantUid: auth.currentUser.uid,
    claimantEmail: auth.currentUser.email,
    claimantVerified: auth.currentUser.emailVerified,
    createdAt: serverTimestamp(),
  };
  const batch = writeBatch(db);
  batch.set(doc(db, 'claims', id), record);
  batch.update(doc(db, 'items', claimData.foundReportId), {
    status: 'Claim Pending',
    claimId: id,
  });
  if (claimData.lostReportId) {
    batch.update(doc(db, 'items', claimData.lostReportId), {
      status: 'Claim Pending',
      claimId: id,
    });
  }
  await batch.commit();
  return record;
}

export async function resolveClaim(claim, decision, rejectionReason = '') {
  const newClaimStatus = decision === 'Approved' ? 'Approved' : 'Rejected';
  const nextReportStatus = decision === 'Approved' ? 'Recovered' : 'Open';

  if (isFirebaseConfigured && db) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'claims', claim.id), {
      status: newClaimStatus,
      rejectionReason: decision === 'Rejected' ? rejectionReason : '',
      verifiedBy: `${ADMIN_NAME} (${ADMIN_EMAIL})`,
      verifiedAt: serverTimestamp(),
      resolvedAt: serverTimestamp(),
    });
    if (claim.foundReportId) {
      batch.update(doc(db, 'items', claim.foundReportId), { status: nextReportStatus });
    }
    if (claim.lostReportId) {
      batch.update(doc(db, 'items', claim.lostReportId), { status: nextReportStatus });
    }
    await batch.commit();
    return;
  }

  const claims = readLS(LS_KEYS.CLAIMS, []);
  const updatedClaims = claims.map((c) =>
    c.id === claim.id
      ? {
          ...c,
          status: newClaimStatus,
          rejectionReason: decision === 'Rejected' ? rejectionReason : '',
          resolvedAt: new Date().toISOString(),
        }
      : c
  );
  writeLS(LS_KEYS.CLAIMS, updatedClaims);

  const reports = readLS(LS_KEYS.REPORTS, []);
  const updatedReports = reports.map((r) => {
    if (r.id === claim.foundReportId || (claim.lostReportId && r.id === claim.lostReportId)) {
      return { ...r, status: nextReportStatus };
    }
    return r;
  });
  writeLS(LS_KEYS.REPORTS, updatedReports);

  notifyLocal('claims', updatedClaims);
  notifyLocal('reports', updatedReports);
}

export async function resetDemoData() {
  const seedReports = getSeedReports();
  const seedClaims = getSeedClaims();

  if (isFirebaseConfigured && db) {
    const batch = writeBatch(db);
    for (const r of seedReports) {
      batch.set(doc(db, 'items', r.id), r);
    }
    for (const c of seedClaims) {
      batch.set(doc(db, 'claims', c.id), c);
    }
    await batch.commit();
    return;
  }

  writeLS(LS_KEYS.REPORTS, seedReports);
  writeLS(LS_KEYS.CLAIMS, seedClaims);
  notifyLocal('reports', seedReports);
  notifyLocal('claims', seedClaims);
}
