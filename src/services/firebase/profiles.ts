import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { StudentProfile } from '../../types';

/**
 * Temporary development-only validation function:
 * Recursively asserts that no property in an object or array is `undefined`.
 * Throws an explicit error with the full property path if an undefined value is found.
 */
export function assertNoUndefinedValues(value: any, path = 'root'): void {
  if (value === undefined) {
    throw new Error(`[Firestore Validation] Unsupported field value 'undefined' found at path: "${path}"`);
  }
  if (value === null || typeof value !== 'object') {
    return;
  }
  // Skip Firestore FieldValue instances (e.g. serverTimestamp())
  if (typeof value.isEqual === 'function' || value.constructor?.name === 'FieldValue') {
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      assertNoUndefinedValues(item, `${path}[${index}]`);
    });
    return;
  }
  for (const [key, val] of Object.entries(value)) {
    assertNoUndefinedValues(val, path ? `${path}.${key}` : key);
  }
}

/**
 * Normalizes user profile data for Firestore.
 * - Converts all optional text fields to empty strings (never undefined)
 * - Sanitizes skills to an array of non-empty strings
 * - Normalizes projects and experiences into valid, fully-defined objects
 * - Ensures flags are strictly boolean (true/false)
 * - Ensures winningPosition is a positive integer when won is true, or null when false
 */
export function normalizeProfileData(profile: Partial<StudentProfile> & { uid: string }): Record<string, any> {
  // Normalize skills to string[]
  const rawSkills = profile.skills || [];
  const cleanSkills: string[] = rawSkills
    .map((s: any) => {
      if (typeof s === 'string') return s.trim();
      if (s && typeof s === 'object' && typeof s.name === 'string') return s.name.trim();
      return '';
    })
    .filter((s: string) => s.length > 0);

  // Normalize projects
  const rawProjects = profile.projects || [];
  const cleanProjects = rawProjects
    .filter((p: any) => {
      const title = String(p?.projectName || p?.title || '').trim();
      const role = String(p?.role || '').trim();
      return title.length > 0 && role.length > 0;
    })
    .map((p: any, idx: number) => {
      const isWon = Boolean(p.won);
      const isParticipated = Boolean(p.participated || isWon);
      let winningPos: number | null = null;
      if (isWon) {
        const num = Number(p.winningPosition);
        winningPos = Number.isInteger(num) && num > 0 ? num : 1;
      }
      return {
        id: String(p.id || `proj-${Date.now()}-${idx}`),
        projectName: String(p.projectName || p.title || '').trim(),
        role: String(p.role || '').trim(),
        competitionName: String(p.competitionName || '').trim(),
        participated: isParticipated,
        won: isWon,
        winningPosition: winningPos
      };
    });

  // Normalize experiences
  const rawExperiences = profile.experiences || [];
  const cleanExperiences = rawExperiences
    .filter((exp: any) => {
      const role = String(exp?.role || '').trim();
      const assoc = String(exp?.association || '').trim();
      return role.length > 0 && assoc.length > 0;
    })
    .map((exp: any, idx: number) => ({
      id: String(exp.id || `exp-${Date.now()}-${idx}`),
      role: String(exp.role || '').trim(),
      association: String(exp.association || '').trim()
    }));

  return {
    uid: String(profile.uid || '').trim(),
    name: String(profile.fullName || profile.name || '').trim(),
    fullName: String(profile.fullName || profile.name || '').trim(),
    email: String(profile.email || '').trim(),
    year: String(profile.academicYear || profile.year || '1st Year'),
    academicYear: String(profile.academicYear || profile.year || '1st Year'),
    department: String(profile.department || '').trim(),
    linkedinUrl: String(profile.linkedinUrl || '').trim(),
    bio: String(profile.bio || profile.aboutMe || '').trim(),
    aboutMe: String(profile.aboutMe || profile.bio || '').trim(),
    avatarUrl: String(profile.avatarUrl || '').trim(),
    collegeId: String(profile.collegeId || '').trim(),
    collegeName: String(profile.collegeName || '').trim(),
    githubUrl: String(profile.githubUrl || '').trim(),
    portfolioUrl: String(profile.portfolioUrl || '').trim(),
    phone: String(profile.phone || '').trim(),
    education: String(profile.education || '').trim(),
    certifications: (profile.certifications || []).map(c => String(c || '').trim()).filter(Boolean),
    achievements: (profile.achievements || []).map(a => String(a || '').trim()).filter(Boolean),
    resumeUrl: String(profile.resumeUrl || '').trim(),
    resumeFileName: String(profile.resumeFileName || '').trim(),
    resumeFileSize: typeof profile.resumeFileSize === 'number' ? profile.resumeFileSize : 0,
    resumeUploadedAt: String(profile.resumeUploadedAt || '').trim(),
    resumeStoragePath: String(profile.resumeStoragePath || '').trim(),
    skills: cleanSkills,
    projects: cleanProjects,
    experiences: cleanExperiences,
    onboardingCompleted: true
  };
}

export async function getStudentProfile(uid: string): Promise<StudentProfile | null> {
  const cached = mockStore.getStudent(uid);

  if (isFirebaseConfigured() && db) {
    try {
      const docRef = doc(db, 'users', uid);
      // Fast race so UI never hangs waiting on network
      const snap = await Promise.race([
        getDoc(docRef),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firestore read timeout')), 2500)
        )
      ]);
      if (snap && snap.exists()) {
        const data = snap.data();
        const profile = {
          ...data,
          uid,
          name: data.name || data.fullName || '',
          fullName: data.fullName || data.name || '',
          year: data.year || data.academicYear || '1st Year',
          academicYear: data.academicYear || data.year || '1st Year',
          department: data.department || '',
          email: data.email || '',
          linkedinUrl: data.linkedinUrl || '',
          bio: data.bio || data.aboutMe || '',
          aboutMe: data.aboutMe || data.bio || '',
          avatarUrl: data.avatarUrl || '',
          collegeId: data.collegeId || '',
          collegeName: data.collegeName || '',
          githubUrl: data.githubUrl || '',
          portfolioUrl: data.portfolioUrl || '',
          phone: data.phone || '',
          education: data.education || '',
          certifications: Array.isArray(data.certifications) ? data.certifications : [],
          achievements: Array.isArray(data.achievements) ? data.achievements : [],
          resumeUrl: data.resumeUrl || '',
          resumeFileName: data.resumeFileName || '',
          resumeFileSize: typeof data.resumeFileSize === 'number' ? data.resumeFileSize : 0,
          resumeUploadedAt: data.resumeUploadedAt || '',
          resumeStoragePath: data.resumeStoragePath || '',
          skills: data.skills || [],
          projects: data.projects || [],
          experiences: data.experiences || [],
          onboardingCompleted: data.onboardingCompleted ?? true,
        } as StudentProfile;

        mockStore.saveProfile(profile);
        return profile;
      }
    } catch (err) {
      console.warn('Firestore read note (using local profile):', err);
    }
  }

  return cached || null;
}

export async function saveStudentProfile(profile: Partial<StudentProfile> & { uid: string }): Promise<StudentProfile> {
  const normalized = normalizeProfileData(profile);
  const localProfile: StudentProfile = {
    ...normalized,
    uid: profile.uid,
    name: normalized.fullName,
    fullName: normalized.fullName,
    year: normalized.academicYear,
    academicYear: normalized.academicYear,
    skills: normalized.skills,
    projects: normalized.projects,
    experiences: normalized.experiences,
    onboardingCompleted: true
  } as StudentProfile;

  // 1. Immediately store in local store so Profile and Discover page update with zero delay!
  mockStore.saveProfile(localProfile);

  if (isFirebaseConfigured() && db) {
    const docRef = doc(db, 'users', profile.uid);

    const payload: Record<string, any> = {
      ...normalized,
      updatedAt: serverTimestamp(),
      createdAt: profile.createdAt || serverTimestamp()
    };

    // Temporary development validation: recursively assert zero undefined values
    assertNoUndefinedValues(payload, `users/${profile.uid}`);

    // 2. Cloud Firestore synchronization with timeout protection
    try {
      await Promise.race([
        setDoc(docRef, payload, { merge: true }),
        new Promise<void>((_, reject) =>
          setTimeout(() => reject(new Error('Cloud Firestore sync timed out')), 3500)
        )
      ]);
      console.info('✓ Profile successfully synced with Cloud Firestore:', profile.uid);
    } catch (err: any) {
      console.warn('Cloud Firestore sync note:', err?.message || err);
    }
  }

  return localProfile;
}

export async function getAllStudentProfiles(): Promise<StudentProfile[]> {
  const localList = mockStore.getAllStudents();

  if (isFirebaseConfigured() && db) {
    try {
      const colRef = collection(db, 'users');
      const snap = await Promise.race([
        getDocs(colRef),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firestore getDocs timeout')), 2500)
        )
      ]);
      const firestoreStudents = snap.docs.map(d => {
        const data = d.data();
        return {
          ...data,
          uid: d.id,
          name: data.name || data.fullName || '',
          fullName: data.fullName || data.name || '',
          year: data.year || data.academicYear || '1st Year',
          academicYear: data.academicYear || data.year || '1st Year',
          department: data.department || '',
          phone: data.phone || '',
          education: data.education || '',
          certifications: Array.isArray(data.certifications) ? data.certifications : [],
          achievements: Array.isArray(data.achievements) ? data.achievements : [],
          resumeUrl: data.resumeUrl || '',
          resumeFileName: data.resumeFileName || '',
          resumeFileSize: typeof data.resumeFileSize === 'number' ? data.resumeFileSize : 0,
          resumeUploadedAt: data.resumeUploadedAt || '',
          resumeStoragePath: data.resumeStoragePath || '',
          skills: data.skills || [],
          projects: data.projects || [],
          experiences: data.experiences || [],
          onboardingCompleted: data.onboardingCompleted ?? true,
        } as StudentProfile;
      });
      
      if (firestoreStudents.length > 0) {
        const combined = [...firestoreStudents];
        const existingUids = new Set(firestoreStudents.map(s => s.uid));
        localList.forEach(ms => {
          if (!existingUids.has(ms.uid)) {
            combined.push(ms);
          }
        });
        return combined;
      }
    } catch (err) {
      console.warn('Could not query users collection from Firestore, using local directory:', err);
    }
  }

  return localList;
}
