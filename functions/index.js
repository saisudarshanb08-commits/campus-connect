import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

initializeApp();

const db = getFirestore();
const adminAuth = getAuth();
const adminEmail = 'saisudarshanb08@gmail.com';
const adminName = 'Sai Sudarshan B';
const otpLifetimeMs = 5 * 60 * 1000;
const resendCooldownMs = 30 * 1000;
const maxAttempts = 5;

function assertAuthorizedAdmin(request) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in before starting admin verification.');
  }
  if (
    request.auth.token.email?.toLowerCase() !== adminEmail ||
    request.auth.token.email_verified !== true
  ) {
    throw new HttpsError('permission-denied', 'Only the verified authorized admin can continue.');
  }
}

function otpRef() {
  return db.collection('admin_otps').doc(adminEmail);
}

function hashCode(uid, code) {
  return createHash('sha256').update(`${uid}:${code}`).digest();
}

async function createChallenge(uid, method) {
  const ref = otpRef();
  const code = method === 'otp' ? String(randomInt(100000, 1000000)) : null;
  const createdAt = Timestamp.now();
  const expiresAt = Timestamp.fromMillis(createdAt.toMillis() + otpLifetimeMs);
  await db.runTransaction(async (transaction) => {
    const previous = await transaction.get(ref);
    if (previous.exists) {
      const lastSentAt = previous.get('lastSentAt')?.toMillis();
      if (lastSentAt && Date.now() - lastSentAt < resendCooldownMs) {
        throw new HttpsError('resource-exhausted', 'Wait briefly before requesting another code.');
      }
    }
    transaction.set(ref, {
      uid,
      method,
      ...(code ? { codeHash: hashCode(uid, code).toString('hex') } : {}),
      createdAt,
      expiresAt,
      lastSentAt: createdAt,
      attempts: 0,
    });
  });
  return { ref, code, expiresAt };
}

async function sendOtpEmail(data, code) {
  const { serviceId, templateId, publicKey } = data;
  if (![serviceId, templateId, publicKey].every((value) => typeof value === 'string' && value.trim())) {
    throw new HttpsError('failed-precondition', 'EmailJS configuration is incomplete.');
  }
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: {
        to_email: adminEmail,
        to_name: adminName,
        otp_code: code,
        expires_in_minutes: 5,
      },
    }),
  });
  if (!response.ok) {
    throw new HttpsError('internal', 'EmailJS did not accept the admin verification email.');
  }
}

async function grantAdminOtpClaim(uid, authTime) {
  const user = await adminAuth.getUser(uid);
  const expiresAt = Math.floor(Date.now() / 1000) + 5 * 60;
  await adminAuth.setCustomUserClaims(uid, {
    ...user.customClaims,
    adminOtpVerified: true,
    adminOtpExpiresAt: expiresAt,
    adminOtpAuthTime: authTime,
  });
  return expiresAt;
}

export const requestAdminOtp = onCall(async (request) => {
  assertAuthorizedAdmin(request);
  const { ref, code, expiresAt } = await createChallenge(request.auth.uid, 'otp');
  try {
    await sendOtpEmail(request.data || {}, code);
  } catch (error) {
    await ref.delete();
    throw error;
  }
  return { expiresAt: expiresAt.toMillis() };
});

export const beginAdminEmailLink = onCall(async (request) => {
  assertAuthorizedAdmin(request);
  const { expiresAt } = await createChallenge(request.auth.uid, 'email-link');
  return { expiresAt: expiresAt.toMillis() };
});

export const cancelAdminEmailLink = onCall(async (request) => {
  assertAuthorizedAdmin(request);
  const ref = otpRef();
  await db.runTransaction(async (transaction) => {
    const challenge = await transaction.get(ref);
    if (
      challenge.exists &&
      challenge.get('uid') === request.auth.uid &&
      challenge.get('method') === 'email-link'
    ) {
      transaction.delete(ref);
    }
  });
  return { cancelled: true };
});

export const verifyAdminOtp = onCall(async (request) => {
  assertAuthorizedAdmin(request);
  const code = request.data?.code;
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw new HttpsError('invalid-argument', 'Enter a six-digit verification code.');
  }
  const ref = otpRef();
  const result = await db.runTransaction(async (transaction) => {
    const challenge = await transaction.get(ref);
    if (
      !challenge.exists ||
      challenge.get('uid') !== request.auth.uid ||
      challenge.get('method') !== 'otp' ||
      challenge.get('expiresAt').toMillis() <= Date.now()
    ) {
      transaction.delete(ref);
      return 'expired';
    }
    if (challenge.get('attempts') >= maxAttempts) return 'locked';

    const supplied = hashCode(request.auth.uid, code);
    const expected = Buffer.from(challenge.get('codeHash'), 'hex');
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      const attempts = challenge.get('attempts') + 1;
      if (attempts >= maxAttempts) {
        transaction.update(ref, {
          attempts,
          locked: true,
          updatedAt: FieldValue.serverTimestamp(),
        });
        return 'locked';
      }
      transaction.update(ref, { attempts, updatedAt: FieldValue.serverTimestamp() });
      return 'incorrect';
    }

    transaction.delete(ref);
    return 'verified';
  });
  if (result === 'expired') {
    throw new HttpsError('deadline-exceeded', 'The code expired. Request a new one.');
  }
  if (result === 'locked') {
    throw new HttpsError('permission-denied', 'Too many incorrect codes. Request a new code.');
  }
  if (result === 'incorrect') {
    throw new HttpsError('permission-denied', 'That verification code is incorrect.');
  }

  return {
    expiresAt: await grantAdminOtpClaim(
      request.auth.uid,
      request.auth.token.auth_time
    ),
  };
});

export const verifyAdminEmailLink = onCall(async (request) => {
  assertAuthorizedAdmin(request);
  if (request.auth.token.firebase?.sign_in_provider !== 'emailLink') {
    throw new HttpsError('permission-denied', 'Complete the Firebase email link before continuing.');
  }

  const ref = otpRef();
  const challenge = await ref.get();
  const authTime = request.auth.token.auth_time;
  if (
    !challenge.exists ||
    challenge.get('uid') !== request.auth.uid ||
    challenge.get('method') !== 'email-link' ||
    challenge.get('expiresAt').toMillis() <= Date.now() ||
    authTime < Math.floor(challenge.get('createdAt').toMillis() / 1000)
  ) {
    await ref.delete();
    throw new HttpsError('deadline-exceeded', 'The email link is expired or was not requested in this session.');
  }

  await ref.delete();
  return {
    expiresAt: await grantAdminOtpClaim(
      request.auth.uid,
      request.auth.token.auth_time
    ),
  };
});
