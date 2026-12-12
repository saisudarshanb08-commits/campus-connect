# Campus Connect – Smart Lost & Found Management System

Campus Connect is a React/Vite lost-and-found application using Firebase Authentication and Cloud Firestore for student profiles, reports, claims, and live campus updates.

## Features

- Email/password and Google Authentication with immediate Student access after profile load.
- Student registration collects a college USN / student ID and department; Google profiles can add a USN when submitting a claim.
- The only Admin account is `saisudarshanb08@gmail.com`, displayed as **Sai Sudarshan B**.
- Verified Admin sign-ins route directly to the Admin dashboard. Unverified password sign-ins use a Firebase email-link handoff; Firestore rules require both the authorized Admin email and a verified email for claim decisions and report deletion.
- Live Lost/Found items are stored in Firestore `items`; private ownership claims are stored in `claims`.
- Claims require private proof, the lost date/time, and a College ID / USN. A user cannot claim their own found-item report.

## Local Setup

1. Copy `.env.example` to `.env` and add the Firebase web app settings.
2. In Firebase Console, enable Email/Password, Google, and Email link (passwordless) sign-in providers. Add your local and production app domains to the authorized domains list.
3. Configure Firestore and deploy its security rules:

   ```bash
   npm install
   npm run build
   firebase deploy --only firestore:rules
   ```

4. Start the frontend:

   ```bash
   npm run dev
   ```

The authentication and reporting flows require Firebase configuration; there is no local-storage authentication bypass.

Students can browse and report without waiting for email verification. Firebase email-link completion supports same-browser mobile handoff and clears the action URL after sign-in.
