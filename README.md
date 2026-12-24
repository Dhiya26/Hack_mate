# HackMate 🚀

> **Spaces That Inspire Collaborative Innovation**  
> A student-focused web platform that connects college students for hackathons, engineering competitions, and innovative projects using an **explainable 5-factor matching system** and **Firebase backend infrastructure**.

Faithfully crafted from the [HackMate Figma Design Reference](https://www.figma.com/design/3jL0u9UWqR50NOoqGTFvdS/Untitled?node-id=3-3&t=sttSwP7x5JWBmh0H-1).

---

## 📸 Figma Visual Identity & Design System

The visual identity accurately reproduces the Figma design specification:
* **Background Canvas:** Warm, tactile stone/linen (`#F4EFE6`, `#FAF7F2`)
* **Dark Containers & Hero:** Deep charcoal floating islands (`#121212`, `#181818`) with ambient glows and high contrast
* **Typography Pairing:**
  * **Editorial Headline:** *Newsreader* serif with custom italic emphasis (*"Spaces That Inspire"*)
  * **Modern UI:** *Plus Jakarta Sans* geometric sans-serif for numbers, cards, and labels
  * **Code / Badges:** *JetBrains Mono* for technical framework tags
* **Brand Accents:** Terracotta Orange (`#E8593A`), Sage Green (`#386641`), Amber (`#D97706`), Deep Slate
* **Components:** Pill-shaped navigation capsule, floating vertical dock, rounded white cards (`20px-28px`), crisp hairline borders, and explainable compatibility badges.

---

## 🛠️ Technology Stack

* **Frontend:**
  * **React 19**
  * **Vite 6**
  * **TypeScript 5.7**
  * **React Router v7**
  * **Framer Motion & Lucide React**
  * **Custom Design Tokens & Modular CSS**
  * **Canvas Confetti** (for celebratory match & application acceptance states)
* **Backend & Cloud:**
  * **Firebase Authentication** (Email/Password, session persistence, auth state listeners, protected routes)
  * **Cloud Firestore** (Top-level collections, subcollections, transactions, composite indexes)
  * **Firebase Storage** (Profile avatars, project attachments with MIME & size restrictions)
  * **Cloud Functions for Firebase** (TypeScript server-side privileged actions: atomic application acceptance, capacity enforcement, event-driven in-app notifications)
  * **Firebase Security Rules** (Granular, role-based, anti-tamper security rules)
  * **Firebase Local Emulator Suite** (Auth, Firestore, Storage, Functions)
* **Deployment:**
  * **Vercel** for the frontend SPA (`vercel.json`)
  * **Firebase** for backend services (`firebase.json`, `firestore.rules`, `storage.rules`)

---

## 🧠 Explainable 5-Factor Matching Engine

HackMate does **not** generate fake random numbers or rely on opaque external black boxes. Compatibility percentages are calculated deterministically using the following configurable weights:

$$\text{Match Score} = (S \times 0.30) + (I \times 0.25) + (R \times 0.20) + (A \times 0.15) + (E \times 0.10)$$

| Factor | Weight | Evaluation Logic |
| :--- | :---: | :--- |
| **Complementary Technical Skills** | **30%** | Rewards complementary skills that broaden team capabilities rather than redundant clones. |
| **Shared Project Interests** | **25%** | Compares domains (AI/ML, IoT, Web Dev, Robotics, Healthcare Tech, FinTech). |
| **Preferred Role Compatibility** | **20%** | Verifies if the student fills an active open position (Frontend, ML, Hardware, UI/UX). |
| **Availability Compatibility** | **15%** | Evaluates active status and overlapping weekly committed sprint hours (5–40 hrs/wk). |
| **Relevant Experience** | **10%** | Takes into account project history and hackathon achievements while welcoming beginners. |

### "Why this match?"
Every score badge opens an **interactive explanation modal** detailing the exact breakdown, factor bars, covered skills, and complementary capabilities.

---

## ⚡ Dual-Mode Architecture (Immediate Demo + Production Firebase)

* **Standalone Interactive Mode:** When run without Firebase API credentials in `.env`, HackMate automatically falls back to an interactive, pre-seeded local storage reactive database containing realistic students (Alex Rivera, Priya Sharma, David Kim, Sarah Chen) and projects (Prism Engine, OmniTrace, Loom UI). You can test every workflow immediately (login, onboarding, search, filtering, applications, invitations, skill-gap analysis, notifications).
* **Production Firebase Mode:** As soon as you provide your project credentials in `.env`, the centralized Firebase layer connects to your live Cloud Firestore, Auth, Storage, and Cloud Functions.

---

## 📁 Project Structure

```text
Hack_Mate/
├── public/                     # Static assets & icons
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.tsx          # Pill navigation capsule, notifications bell, user menu
│   │   │   ├── FloatingDock.tsx    # Vertical floating dock from Figma hero
│   │   │   ├── Footer.tsx          # Refined editorial footer
│   │   │   ├── CompatibilityBadge.tsx # Percentage badge with explainable modal trigger
│   │   │   ├── WhyMatchModal.tsx   # Detailed 5-factor breakdown modal
│   │   │   └── SkillTag.tsx        # Technical skill pills
│   │   ├── student/
│   │   │   └── StudentCard.tsx     # Student profile card with match score & invite button
│   │   └── team/
│   │       ├── TeamCard.tsx        # Project card matching Figma Curated Active Projects
│   │       ├── SkillGapCard.tsx    # Team skill-gap analysis & candidate recommendations
│   │       ├── ApplyTeamModal.tsx  # Application submission with role picker
│   │       └── InviteStudentModal.tsx # Team invitation modal for leaders
│   ├── context/
│   │   ├── AuthContext.tsx         # User authentication & demo persona switcher
│   │   └── NotificationContext.tsx # Real-time in-app alerts & unread counters
│   ├── pages/
│   │   ├── LandingPage.tsx         # Faithful Figma landing frame reproduction
│   │   ├── LoginPage.tsx           # Authentication with quick 1-click persona logins
│   │   ├── RegisterPage.tsx        # Student account creation
│   │   ├── ForgotPasswordPage.tsx  # Password reset flow
│   │   ├── OnboardingPage.tsx      # 4-step student onboarding wizard
│   │   ├── DashboardPage.tsx       # Personalized student hub & recommended squads
│   │   ├── DiscoverPage.tsx        # Multi-dimensional talent search & filtering
│   │   ├── StudentProfilePage.tsx  # Detailed student portfolio & skills
│   │   ├── TeamsPage.tsx           # Squad directory with track filtering
│   │   ├── CreateTeamPage.tsx      # Team creation & open position authoring
│   │   ├── TeamDetailPage.tsx      # Team overview & skill-gap audit
│   │   ├── ManageTeamPage.tsx      # Team leader application review & capacity gate
│   │   ├── ApplicationsPage.tsx    # Sent applications & received invitations
│   │   ├── NotificationsPage.tsx   # Centralized notification dispatch
│   │   ├── ProfileEditPage.tsx     # Profile updating
│   │   └── AboutPage.tsx           # Algorithmic transparency documentation
│   ├── services/
│   │   ├── firebase/
│   │   │   ├── firebase.ts         # Centralized SDK init & emulator bindings
│   │   │   ├── auth.ts             # Auth wrapper
│   │   │   ├── profiles.ts         # User profile CRUD
│   │   │   ├── matching.ts         # Deterministic matching engine
│   │   │   ├── teams.ts            # Team service & skill-gap analysis
│   │   │   ├── applications.ts     # Atomic application workflows
│   │   │   ├── invitations.ts      # Invitation workflows
│   │   │   └── notifications.ts    # Notification subscriptions
│   │   └── mockStore.ts            # Pre-seeded local persistent demo store
│   ├── styles/
│   │   ├── design-tokens.css       # Figma color palette, radii, typography
│   │   └── globals.css             # Base styles, resets, and utility classes
│   ├── types/
│   │   └── index.ts                # TypeScript interfaces for all data entities
│   ├── App.tsx                     # Protected router configuration
│   └── main.tsx                    # React 19 entry point
├── functions/                      # Cloud Functions for Firebase
│   ├── src/
│   │   └── index.ts                # Callable acceptApplication, triggers
│   ├── package.json
│   └── tsconfig.json
├── firebase.json                   # Hosting, Firestore, Storage & Emulator config
├── firestore.rules                 # Hardened Firestore security rules
├── firestore.indexes.json          # Composite indexes for compound queries
├── storage.rules                   # Security rules for avatar & asset uploads
├── .env.example                    # Client environment template
├── .firebaserc.example             # Firebase project alias template
├── vercel.json                     # Vercel deployment rewrite rules
└── package.json
```

---

## 🚀 Quickstart Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
The app will launch at `http://localhost:3000`. You can immediately use the 1-click demo personas to explore all features!

### 3. Build for Production
```bash
npm run build
```

---

## 🔒 Firebase Configuration Setup Guide

To link your live Firebase project:

1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project (e.g. `hackmate-prod`).
2. Enable the following services:
   * **Authentication:** Enable *Email/Password*.
   * **Cloud Firestore:** Create in production mode (location: your preferred region).
   * **Firebase Storage:** Enable default storage bucket.
   * **Cloud Functions:** (Blaze plan required for Cloud Functions).
3. Under **Project Settings > General > Your Apps**, click **Web App (`</>`)** and register `HackMate Web`.
4. Copy your web app config keys into a `.env` file in the project root:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...
   VITE_FIREBASE_AUTH_DOMAIN=hackmate-prod.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=hackmate-prod
   VITE_FIREBASE_STORAGE_BUCKET=hackmate-prod.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
   VITE_FIREBASE_APP_ID=1:1234567890:web:...
   VITE_USE_FIREBASE_EMULATOR=false
   ```
5. Deploy Security Rules and Indexes to Firebase:
   ```bash
   firebase login
   firebase use --add hackmate-prod
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
6. Deploy Cloud Functions:
   ```bash
   firebase deploy --only functions
   ```

---

## 🧪 Local Firebase Emulator Suite

You can test Authentication, Firestore, Storage, and Cloud Functions locally without incurring cloud charges:

```bash
# Start the emulators
firebase emulators:start
```
Set `VITE_USE_FIREBASE_EMULATOR=true` in your `.env` file to connect the React client directly to the local emulators (`Auth: 9099`, `Firestore: 8080`, `Storage: 9199`, `Functions: 5001`).

---

## 🌐 Vercel Deployment Instructions

1. Push your code to GitHub.
2. Go to [Vercel](https://vercel.com/) and click **Add New Project > Import Git Repository**.
3. Framework Preset: **Vite**.
4. In the **Environment Variables** section, paste all `VITE_FIREBASE_*` variables from your `.env`.
5. Click **Deploy**. Vercel will build using `vercel.json` with single-page routing enabled.

---

## 🛡️ Security Guarantees & Anti-Tamper Measures

* **Profile Ownership:** Students can only update their own profile document (`request.auth.uid == userId`).
* **Team Capacity Enforcement:** Simultaneous applications are processed via an atomic Firestore transaction / Cloud Function that verifies `memberCount < teamSizeLimit` before adding members.
* **Role Tampering Prevention:** Clients cannot arbitrarily mark applications as `accepted` or elevate their own privileges.
* **Storage Protection:** Only authenticated owners can write images to `/avatars/{userId}/...` with a 5MB size limit and image MIME restrictions.
