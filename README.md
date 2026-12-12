# Campus Connect – Smart Lost & Found Management System

Campus Connect is a React/Vite lost-and-found application using Firebase Authentication and Cloud Firestore for student profiles, reports, claims, and live campus updates.

## Features

- Email/password and Google Authentication with verified-email gating.
- Student profiles require a college USN / student ID and department.
- The only Admin account is `saisudarshanb08@gmail.com`, displayed as **Sai Sudarshan B**.
- Admin actions require a six-digit email OTP (EmailJS) or Firebase email-link verification. A verified-admin custom claim expires after five minutes and is required by Firestore rules for report deletion, claim decisions, and data reset.
- Live Lost/Found items are stored in Firestore `items`; private ownership claims are stored in `claims`.
- Claims require private proof, the lost date/time, and verified profile details. A user cannot claim their own found-item report.

## Local Setup

1. Copy `.env.example` to `.env` and add the Firebase web app settings.
2. In Firebase Console, enable Email/Password and Google providers. Enable email-link sign-in if you plan to use the admin fallback.
3. Configure Firestore and deploy its rules and the admin-verification callable functions:

   ```bash
   npm install
   npm run build
   firebase deploy --only firestore:rules,functions
   ```

4. Start the frontend:

   ```bash
   npm run dev
   ```

The authentication and reporting flows require Firebase configuration; there is no local-storage authentication bypass.

## Optional Admin OTP Delivery

Set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` in `.env` to deliver the six-digit OTP through EmailJS. The EmailJS template should address `to_email` and can use `to_name`, `otp_code`, and `expires_in_minutes`.

When these settings are omitted, the app requests a Firebase email sign-in link as the second verification step. Admin OTP records are server-written and inaccessible to clients; callable functions issue the short-lived custom claim that Firestore rules require.
