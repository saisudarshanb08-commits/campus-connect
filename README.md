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
# Campus Connect — Smart Lost & Found Management System

> **Live Application:** [campus-connect-app-7d11a.web.app](https://campus-connect-app-7d11a.web.app)  
> **Department:** Artificial Intelligence & Data Science (AI & DS) — B.M.S. College of Engineering (BMSCE), Bengaluru

**Campus Connect** is a real-time, full-stack web application designed to streamline reporting, matching, and recovering lost and found items across college campuses. Built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Firebase**, it combines an Editorial Dark Spotlight interface with a friction-free 3-tab student workspace, automated multi-factor item matching, and role-based administrative verification.

---

## Key Features

- **Editorial Dark Spotlight Landing & Motion UI:** Pitch-black canvas (`#09090B`) with topographic backdrop lines, floating angled item showcase cards, interactive category switchers (`Electronics`, `ID & Cards`, `Books & Gear`), and fluid `framer-motion` transitions.
- **Streamlined 3-Tab Student Workspace:**
  1. **Browse & Search:** Real-time Firestore feed with instant keyword search, lost/found status filters, and campus zone tags.
  2. **Report Lost / Found:** Guided submission workflow capturing item category, description, campus location, date/time, and contact details.
  3. **My Activity & Matches:** Live personal tracker displaying reported items, claim statuses, and automated match confidence scores.
- **5-Factor Smart Matching Engine:** Evaluates item category, title/keyword similarity, campus block proximity, date/time window, and status polarity (`Lost` vs. `Found`) to surface high-confidence recovery matches automatically.
- **Role-Based Access & Database Security:**
  - **Authentication:** Supports both **Google Sign-In** and **Email/Password** authentication via Firebase Auth.
  - **Database-Level Security (`firestore.rules`):** Enforces authenticated read/create access for students while restricting claim approvals, status updates, and item moderation strictly to verified Admin credentials.
- **Admin Verification & Analytics Dashboard:** Dedicated moderation and recovery analytics view for verifying ownership claims, resolving recovered items, and tracking campus-wide recovery rates.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite |
| **Styling & Motion** | Tailwind CSS, Framer Motion, Lucide React Icons |
| **Analytics & Charts** | Recharts |
| **Authentication** | Firebase Authentication (Google Sign-In & Email/Password) |
| **Database & Security** | Cloud Firestore, Firestore Security Rules |
| **Hosting & Deployment** | Firebase Hosting (`campus-connect-app-7d11a.web.app`) |

---

## System Architecture & Project Structure

```text
campus-connect/
├── public/                 # Static assets and favicons
├── src/
│   ├── components/         # Modular UI components (Hero Showcase, 3-Tab Student View, Admin Dashboard, Auth Modal)
│   ├── context/            # AuthContext & real-time Firestore state management
│   ├── firebase.js         # Firebase SDK initialization using Vite environment variables
│   ├── utils/              # 5-factor item matching algorithm & formatting helpers
│   ├── App.jsx             # Role-based routing & layout orchestration
│   └── main.jsx            # Application entry point
├── firestore.rules         # Database-level role & ownership security rules
├── firebase.json           # Firebase Hosting configuration
├── .env.example            # Template for Firebase environment variables
└── package.json            # Project dependencies and build scripts
Team Member	USN	Primary Responsibilities & Deliverables
B Sai Sudarshan	1BM25AD010	System Architecture, Firebase Integration & Deployment: Configured Firebase project (campus-connect-app-7d11a), implemented Google & Email/Password authentication flows, authored firestore.rules role-based access control, and managed production builds and Firebase Hosting deployment.
Sujit Bhaskar Bhat	1BM25AD058	Smart Matching Logic, Data Modeling & Admin Analytics: Designed Cloud Firestore schemas (users, items, claims), implemented the 5-factor lost-and-found similarity scoring engine, and built real-time onSnapshot listeners and Admin verification/analytics workflows.
Sushant Sudhir Kodkani	1BM25AD060	Frontend Engineering, UI/UX & Motion Design: Engineered the responsive React + Tailwind CSS interface, implemented the Editorial Dark Spotlight showcase with Framer Motion animations, and built the 3-tab Student Workspace (Browse & Search, Report Lost / Found, My Activity & Matches).
git clone [https://github.com/saisudarshanb08-commits/campus-connect.git](https://github.com/saisudarshanb08-commits/campus-connect.git)
cd campus-connect
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id


npm run build
firebase deploy --only hosting
