import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AuthUser,
  subscribeToAuthState,
  loginWithEmail,
  registerWithEmail,
  logoutUser
} from '../services/firebase/auth';
import { getStudentProfile, saveStudentProfile } from '../services/firebase/profiles';
import { isFirebaseConfigured } from '../services/firebase/firebase';
import { mockStore } from '../services/mockStore';
import { StudentProfile } from '../types';

interface AuthContextType {
  currentUser: AuthUser | null;
  studentProfile: StudentProfile | null;
  loading: boolean;
  isConfigured: boolean;
  isGuest: boolean;
  enterGuestMode: () => void;
  exitGuestMode: () => void;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<StudentProfile>) => Promise<StudentProfile>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem('hackmate_guest') === 'true';
    } catch {
      return false;
    }
  });
  const isConfigured = isFirebaseConfigured();

  const enterGuestMode = () => {
    try {
      window.sessionStorage.setItem('hackmate_guest', 'true');
    } catch {
      // ignore storage errors
    }
    setIsGuest(true);
  };

  const exitGuestMode = () => {
    try {
      window.sessionStorage.removeItem('hackmate_guest');
    } catch {
      // ignore storage errors
    }
    setIsGuest(false);
  };

  const loadProfile = async (uid: string) => {
    try {
      const profile = await getStudentProfile(uid);
      if (profile) {
        setStudentProfile(profile);
      }
      return profile;
    } catch (err) {
      console.warn('Failed to load profile:', err);
      return null;
    }
  };

  useEffect(() => {
    let isMounted = true;
    const unsubscribe = subscribeToAuthState(async (user) => {
      if (!isMounted) return;
      setCurrentUser(user);
      if (user) {
        exitGuestMode();
        // Fast-path: check locally cached profile first
        const cached = mockStore.getStudent(user.uid);
        if (cached && isMounted) {
          setStudentProfile(cached);
        }
        // Immediately end loading state so the app never freezes on "Authenticating session..."
        if (isMounted) {
          setLoading(false);
        }
        // Asynchronously sync profile in background
        loadProfile(user.uid).then(p => {
          if (p && isMounted) {
            setStudentProfile(p);
          }
        });
      } else {
        setStudentProfile(null);
        if (isMounted) {
          setLoading(false);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const user = await loginWithEmail(email, pass);
      exitGuestMode();
      setCurrentUser(user);
      const cached = mockStore.getStudent(user.uid);
      if (cached) setStudentProfile(cached);
      await loadProfile(user.uid);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, pass: string, fullName?: string) => {
    setLoading(true);
    try {
      const user = await registerWithEmail(email, pass, fullName);
      exitGuestMode();
      setCurrentUser(user);
      const cached = mockStore.getStudent(user.uid);
      if (cached) setStudentProfile(cached);
      await loadProfile(user.uid);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await logoutUser();
    exitGuestMode();
    setCurrentUser(null);
    setStudentProfile(null);
  };

  const updateProfile = async (data: Partial<StudentProfile>): Promise<StudentProfile> => {
    if (!currentUser) throw new Error('User not logged in');
    const updated = await saveStudentProfile({ ...data, uid: currentUser.uid });
    setStudentProfile(updated);
    return updated;
  };

    const refreshProfile = async () => {
    if (currentUser) {
      await loadProfile(currentUser.uid);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        studentProfile,
        loading,
        isConfigured,
        isGuest,
        enterGuestMode,
        exitGuestMode,
        login,
        register,
        logout,
        updateProfile,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
