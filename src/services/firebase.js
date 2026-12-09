import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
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
} from 'firebase/firestore';
import { DEMO_USERS } from '../constants/campusData';
import { getSeedReports, getSeedClaims } from './seedData';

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
    '[Campus Connect] VITE_FIREBASE_API_KEY appears malformed (e.g. contains invalid character like "@"). Falling back to LocalStorage Demo Mode until a valid Firebase Web API key is provided in .env.'
  );
}

export const isFirebaseConfigured = Boolean(
  isValidApiKeyFormat &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

// === LocalStorage Fallback Keys ===
const LS_KEYS = {
  USER: 'cc_current_user',
  USERS_DB: 'cc_users_db',
  REPORTS: 'cc_reports',
  CLAIMS: 'cc_claims',
};

const localListeners = {
  auth: new Set(),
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
  if (!localStorage.getItem(LS_KEYS.USERS_DB)) {
    const initialUsers = Object.values(DEMO_USERS).map((u) => ({
      ...u,
      password: 'demo1234',
    }));
    writeLS(LS_KEYS.USERS_DB, initialUsers);
  }
}

ensureLocalSeed();

// === Auth API ===

export function onAuthChange(callback) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        callback(null);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'users', fbUser.uid));
        if (snap.exists()) {
          callback({ uid: fbUser.uid, ...snap.data() });
        } else {
          callback({
            uid: fbUser.uid,
            email: fbUser.email,
            fullName: fbUser.email?.split('@')[0] || 'Campus User',
            collegeId: '1BM25XX000',
            department: 'General',
            role: 'Student',
          });
        }
      } catch {
        callback(null);
      }
    });
  }

  localListeners.auth.add(callback);
  callback(readLS(LS_KEYS.USER, null));
  return () => localListeners.auth.delete(callback);
}

export async function registerUser({
  fullName,
  collegeId,
  email,
  password,
  department,
  role,
}) {
  if (isFirebaseConfigured && auth && db) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profile = {
      uid: cred.user.uid,
      fullName,
      collegeId,
      email,
      department,
      role,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), profile);
    return profile;
  }

  const users = readLS(LS_KEYS.USERS_DB, []);
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('An account with this college email already exists.');
  }

  const newUser = {
    uid: `local-${Date.now()}`,
    fullName,
    collegeId,
    email,
    password,
    department,
    role,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeLS(LS_KEYS.USERS_DB, users);

  const { password: _, ...safeUser } = newUser;
  writeLS(LS_KEYS.USER, safeUser);
  notifyLocal('auth', safeUser);
  return safeUser;
}

export async function loginUser({ email, password }) {
  if (isFirebaseConfigured && auth && db) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    return snap.exists() ? { uid: cred.user.uid, ...snap.data() } : { uid: cred.user.uid, email };
  }

  const users = readLS(LS_KEYS.USERS_DB, []);
  const found = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!found) {
    throw new Error('Invalid email or password. Try a 1-Click Demo Login below.');
  }
  const { password: _, ...safeUser } = found;
  writeLS(LS_KEYS.USER, safeUser);
  notifyLocal('auth', safeUser);
  return safeUser;
}

export async function demoLogin(role) {
  const demoProfile = DEMO_USERS[role];
  if (!demoProfile) throw new Error('Unknown demo role.');

  if (isFirebaseConfigured && auth && db) {
    // Attempt Firebase sign-in; if user doesn't exist yet, register them automatically
    try {
      const cred = await signInWithEmailAndPassword(auth, demoProfile.email, 'demo1234');
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      return snap.exists() ? { uid: cred.user.uid, ...snap.data() } : demoProfile;
    } catch {
      const cred = await createUserWithEmailAndPassword(auth, demoProfile.email, 'demo1234');
      const profile = { ...demoProfile, uid: cred.user.uid };
      await setDoc(doc(db, 'users', cred.user.uid), profile);
      return profile;
    }
  }

  writeLS(LS_KEYS.USER, demoProfile);
  notifyLocal('auth', demoProfile);
  return demoProfile;
}

export async function logoutUser() {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
    return;
  }
  localStorage.removeItem(LS_KEYS.USER);
  notifyLocal('auth', null);
}

// === Reports API ===

export function subscribeReports(callback) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(items);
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
  if (isFirebaseConfigured && db) {
    const prefix = reportData.type === 'Lost' ? 'L' : 'F';
    const id = `${prefix}-${Math.floor(100 + Math.random() * 900)}-${Date.now().toString().slice(-3)}`;
    const record = {
      ...reportData,
      id,
      status: reportData.status || 'Open',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'reports', id), record);
    return record;
  }

  const reports = readLS(LS_KEYS.REPORTS, []);
  const id = generateReportId(reportData.type, reports);
  const record = {
    ...reportData,
    id,
    status: reportData.status || 'Open',
    createdAt: new Date().toISOString(),
  };
  const updated = [record, ...reports];
  writeLS(LS_KEYS.REPORTS, updated);
  notifyLocal('reports', updated);
  return record;
}

export async function updateReportStatus(reportId, status, extraFields = {}) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'reports', reportId), { status, ...extraFields });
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
    await deleteDoc(doc(db, 'reports', reportId));
    return;
  }

  const reports = readLS(LS_KEYS.REPORTS, []);
  const updated = reports.filter((r) => r.id !== reportId);
  writeLS(LS_KEYS.REPORTS, updated);
  notifyLocal('reports', updated);
}

// === Claims API ===

export function subscribeClaims(callback) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'claims'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(items);
    });
  }

  ensureLocalSeed();
  localListeners.claims.add(callback);
  callback(readLS(LS_KEYS.CLAIMS, []));
  return () => localListeners.claims.delete(callback);
}

export async function createClaim(claimData) {
  if (isFirebaseConfigured && db) {
    const id = `CLM-${Date.now().toString().slice(-4)}`;
    const record = {
      ...claimData,
      id,
      status: 'Pending',
      rejectionReason: '',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'claims', id), record);
    if (claimData.foundReportId) {
      await updateDoc(doc(db, 'reports', claimData.foundReportId), { status: 'Claim Pending' });
    }
    if (claimData.lostReportId) {
      await updateDoc(doc(db, 'reports', claimData.lostReportId), { status: 'Claim Pending' });
    }
    return record;
  }

  const claims = readLS(LS_KEYS.CLAIMS, []);
  const id = `CLM-${301 + claims.length}`;
  const record = {
    ...claimData,
    id,
    status: 'Pending',
    rejectionReason: '',
    createdAt: new Date().toISOString(),
  };
  const updatedClaims = [record, ...claims];
  writeLS(LS_KEYS.CLAIMS, updatedClaims);

  const reports = readLS(LS_KEYS.REPORTS, []);
  const updatedReports = reports.map((r) => {
    if (r.id === claimData.foundReportId || (claimData.lostReportId && r.id === claimData.lostReportId)) {
      return { ...r, status: 'Claim Pending' };
    }
    return r;
  });
  writeLS(LS_KEYS.REPORTS, updatedReports);

  notifyLocal('claims', updatedClaims);
  notifyLocal('reports', updatedReports);
  return record;
}

export async function resolveClaim(claim, decision, rejectionReason = '') {
  const newClaimStatus = decision === 'Approved' ? 'Approved' : 'Rejected';
  const nextReportStatus = decision === 'Approved' ? 'Recovered' : 'Open';

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'claims', claim.id), {
      status: newClaimStatus,
      rejectionReason: decision === 'Rejected' ? rejectionReason : '',
      resolvedAt: new Date().toISOString(),
    });
    if (claim.foundReportId) {
      await updateDoc(doc(db, 'reports', claim.foundReportId), { status: nextReportStatus });
    }
    if (claim.lostReportId) {
      await updateDoc(doc(db, 'reports', claim.lostReportId), { status: nextReportStatus });
    }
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
      batch.set(doc(db, 'reports', r.id), r);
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
