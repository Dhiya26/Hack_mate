import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile as updateFirebaseProfile,
  User
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { StudentProfile } from '../../types';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

/**
 * Maps Firebase Auth error codes to user-friendly error messages
 */
export function getFirebaseAuthErrorMessage(error: any): string {
  if (!error) return 'An unexpected error occurred. Please try again.';
  
  const code = error.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address (e.g. name@university.edu).';
    case 'auth/weak-password':
      return 'Password is too weak. Please choose a password with at least 6 characters.';
    case 'auth/user-not-found':
      return 'No account was found with this email. Please check your spelling or register.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please verify and try again, or reset your password.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please verify your credentials and try again.';
    case 'auth/user-disabled':
      return 'This student account has been disabled. Please contact your campus administrator.';
    case 'auth/too-many-requests':
      return 'Too many unsuccessful attempts. Access to this account has been temporarily disabled. Please reset your password or try again later.';
    case 'auth/network-request-failed':
      return 'Network connection error. Please check your internet connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email and password authentication is not enabled. Please enable it in Firebase Console > Authentication > Sign-in method.';
    default:
      return error.message || 'Authentication failed. Please verify your details and try again.';
  }
}

const LOCAL_AUTH_KEY = 'hackmate_local_credentials_v1';

function getLocalCredentials(): Record<string, { password: string; uid: string; name: string }> {
  try {
    const raw = localStorage.getItem(LOCAL_AUTH_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function saveLocalCredentials(creds: Record<string, { password: string; uid: string; name: string }>) {
  try {
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(creds));
  } catch {}
}

/**
 * Register a new student with email, password, and optional full name
 */
export async function registerWithEmail(
  email: string,
  pass: string,
  fullName?: string
): Promise<AuthUser> {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured() && auth) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      const cleanName = fullName?.trim() || email.split('@')[0];

      // Update Firebase Auth user display name
      try {
        await updateFirebaseProfile(cred.user, {
          displayName: cleanName
        });
      } catch (profileErr) {
        console.warn('Could not update Firebase Auth displayName:', profileErr);
      }

      // Initialize user profile in Firestore
      if (db) {
        try {
          const userDocRef = doc(db, 'users', cred.user.uid);
          const existingSnap = await getDoc(userDocRef);
          if (!existingSnap.exists()) {
            const initialProfile: StudentProfile = {
              uid: cred.user.uid,
              fullName: cleanName,
              email: cred.user.email || cleanEmail,
              collegeId: '',
              collegeName: '',
              department: '',
              academicYear: '1st Year',
              bio: '',
              avatarUrl: cred.user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}`,
              skills: [],
              interests: [],
              preferredRoles: [],
              availability: {
                hoursPerWeek: 15,
                status: 'Looking for Team'
              },
              projects: [],
              hackathonExperience: { count: 0 },
              profileVisibility: 'public',
              onboardingCompleted: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            };
            await setDoc(userDocRef, initialProfile);
          }
        } catch (dbErr) {
          console.warn('Could not create initial Firestore user document:', dbErr);
        }
      }

      // Store local credentials
      const localCreds = getLocalCredentials();
      localCreds[cleanEmail] = {
        password: pass,
        uid: cred.user.uid,
        name: cleanName
      };
      saveLocalCredentials(localCreds);

      return {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cleanName,
        photoURL: cred.user.photoURL
      };
    } catch (err: any) {
      throw new Error(getFirebaseAuthErrorMessage(err));
    }
  }

  // Fallback demo mode only if Firebase credentials not configured
  const localCreds = getLocalCredentials();
  if (localCreds[cleanEmail]) {
    throw new Error('An account with this email address already exists. Please sign in instead.');
  }

  const newStudent: StudentProfile = {
    uid: `demo-user-${Date.now()}`,
    fullName: fullName?.trim() || email.split('@')[0],
    email: cleanEmail,
    collegeId: 'demo-college',
    collegeName: 'HackMate Campus',
    department: 'Computer Science',
    academicYear: '3rd Year',
    bio: '',
    skills: [],
    interests: [],
    preferredRoles: [],
    availability: {
      hoursPerWeek: 15,
      status: 'Looking for Team'
    },
    projects: [],
    hackathonExperience: { count: 0 },
    profileVisibility: 'public',
    onboardingCompleted: false
  };

  localCreds[cleanEmail] = {
    password: pass,
    uid: newStudent.uid,
    name: newStudent.fullName
  };
  saveLocalCredentials(localCreds);

  mockStore.saveProfile(newStudent);
  mockStore.switchUser(newStudent.uid);

  return {
    uid: newStudent.uid,
    email: newStudent.email,
    displayName: newStudent.fullName,
    photoURL: null
  };
}

/**
 * Login student with email and password
 */
export async function loginWithEmail(email: string, pass: string): Promise<AuthUser> {
  const cleanEmail = email.trim().toLowerCase();

  if (isFirebaseConfigured() && auth) {
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);

      // Save credentials locally for offline continuity
      const localCreds = getLocalCredentials();
      localCreds[cleanEmail] = {
        password: pass,
        uid: cred.user.uid,
        name: cred.user.displayName || email.split('@')[0]
      };
      saveLocalCredentials(localCreds);

      return {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName,
        photoURL: cred.user.photoURL
      };
    } catch (err: any) {
      throw new Error(getFirebaseAuthErrorMessage(err));
    }
  }

  // Fallback demo mode only if Firebase credentials not configured
  const localCreds = getLocalCredentials();
  const stored = localCreds[cleanEmail];

  if (!stored) {
    const students = mockStore.getAllStudents();
    const found = students.find(s => s.email.toLowerCase() === cleanEmail);
    if (!found) {
      throw new Error('No account found with this email. Please check your spelling or register.');
    }
    localCreds[cleanEmail] = { password: pass, uid: found.uid, name: found.fullName };
    saveLocalCredentials(localCreds);
  } else if (stored.password !== pass) {
    throw new Error('Incorrect password. Please verify your credentials and try again.');
  }

  const students = mockStore.getAllStudents();
  let found = students.find(s => s.email.toLowerCase() === cleanEmail);
  if (!found) {
    const cleanName = email.split('@')[0];
    found = {
      uid: stored?.uid || `user-${Date.now()}`,
      fullName: stored?.name || (cleanName.charAt(0).toUpperCase() + cleanName.slice(1)),
      email: cleanEmail,
      collegeId: 'psgitech',
      collegeName: 'PSG iTech',
      department: 'B.Tech Electronics Engineering (VLSI Design & Technology)',
      academicYear: '2nd Year',
      bio: '',
      aboutMe: '',
      skills: [],
      interests: [],
      preferredRoles: [],
      availability: {
        hoursPerWeek: 15,
        status: 'Looking for Team'
      },
      projects: [],
      experiences: [],
      hackathonExperience: { count: 0 },
      profileVisibility: 'public',
      onboardingCompleted: false
    };
    mockStore.saveProfile(found);
  }
  mockStore.switchUser(found.uid);

  return {
    uid: found.uid,
    email: found.email,
    displayName: found.fullName,
    photoURL: found.avatarUrl || null
  };
}

/**
 * Sign out current student
 */
export async function logoutUser(): Promise<void> {
  if (isFirebaseConfigured() && auth) {
    await signOut(auth);
  }
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<void> {
  if (isFirebaseConfigured() && auth) {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      throw new Error(getFirebaseAuthErrorMessage(err));
    }
  } else {
    console.info(`[Demo Mode] Simulated password reset sent to ${email}`);
  }
}

/**
 * Listen to auth state changes with real Firebase Authentication
 */
export function subscribeToAuthState(callback: (user: AuthUser | null) => void) {
  if (isFirebaseConfigured() && auth) {
    return onAuthStateChanged(auth, (firebaseUser: User | null) => {
      if (firebaseUser) {
        callback({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL
        });
      } else {
        callback(null);
      }
    });
  }

  // In demo mode only if Firebase not configured
  const current = mockStore.getCurrentUser();
  callback({
    uid: current.uid,
    email: current.email,
    displayName: current.fullName,
    photoURL: current.avatarUrl || null
  });

  return () => {};
}
