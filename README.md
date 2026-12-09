# Campus Connect – Smart Lost & Found Management System

A full-stack campus Lost & Found web application built with **React (Vite)**, **Tailwind CSS**, **Lucide Icons**, **Recharts**, and **Firebase (Authentication + Cloud Firestore)** with an automatic **LocalStorage Demo Mode** fallback when Firebase environment variables are not configured.

## Key Features

- **Role-Based Authentication & 1-Click Demo Login:** Supports `Student`, `Faculty`, and `Admin` roles with College ID, Department, and instant demo login buttons.
- **Dashboard & Live Feed:** Real-time KPI cards (Total Lost, Total Found, Active Smart Matches, Items Recovered) and live activity feed.
- **Dual Lost / Found Reporting:** `L-xxx` and `F-xxx` forms with image URL or compressed local image upload, triggering instant Smart Matching.
- **Search & Multi-Filter Explorer:** Real-time search + filters for Type, Category, Colour, Campus Location, Date Range, and Status with Grid/List view toggle.
- **100-Point Smart Matching Engine (`src/services/matchingEngine.js`):**
  - Item Name Similarity (30 pts — token overlap + Dice bigram similarity)
  - Category Match (20 pts)
  - Colour Match (20 pts)
  - Campus Location Match (20 pts)
  - Date Proximity (10 pts — 10 pts same day, -2 pts/day)
- **Ownership Claim & Admin Verification Console:** Private verification proof submitted by claimants and reviewed side-by-side by Campus Security Admins (`Approve & Mark Recovered`, `Reject Claim`, `Delete Report`, `Reset Demo Data`).
- **Campus Analytics Dashboard (Recharts):** 4 interactive charts covering lost categories, campus location hotspots, monthly Lost vs. Found trends, and item recovery rates.

## Quick Start

```bash
npm install
npm run dev
```

The app runs immediately in **LocalStorage Demo Mode** with preloaded realistic campus data (8 lost items, 8 found items including 3 high-scoring matching pairs, and 2 pending claims).

## Optional Firebase Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in your Firebase project keys (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).
3. Enable **Email/Password** authentication and **Cloud Firestore** in your Firebase Console.
4. Build and deploy to Firebase Hosting:
   ```bash
   npm run build
   firebase deploy
   ```
