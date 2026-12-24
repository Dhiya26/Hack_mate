import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { StudentProfile } from '../../types';

// Keep base64 payload comfortably under Firestore's 1 MiB document limit (650 KB binary ~= 867 KB base64)
export const MAX_RESUME_SIZE_BYTES = 650 * 1024; // 650 KB

export interface ResumeValidationResult {
  valid: boolean;
  error?: string;
}

export interface ResumeUploadResult {
  resumeUrl: string;
  resumeFileName: string;
  resumeFileSize: number;
  resumeUploadedAt: string;
  resumeStoragePath: string;
  syncedToCloud?: boolean;
  syncNote?: string;
}

/**
 * Validates that a file is a genuine PDF within the maximum allowed size.
 */
export async function validateResumePdf(file: File): Promise<ResumeValidationResult> {
  if (!file) {
    return { valid: false, error: 'Please select a PDF file to upload.' };
  }

  const lowerName = file.name.toLowerCase();
  const hasPdfExt = lowerName.endsWith('.pdf');
  const hasPdfMime = file.type === 'application/pdf' || file.type === '';

  if (!hasPdfExt || !hasPdfMime) {
    return { valid: false, error: 'Only PDF files (.pdf) are supported.' };
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected PDF file is empty.' };
  }

  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return {
      valid: false,
      error: `Resume PDF must be 650 KB or smaller (yours is ${formatFileSize(file.size)}). Please compress the PDF and try again.`
    };
  }

  // Verify PDF header magic bytes ("%PDF-")
  try {
    const headerBuffer = await file.slice(0, 5).arrayBuffer();
    const header = new TextDecoder('ascii').decode(headerBuffer);
    if (!header.startsWith('%PDF-')) {
      return { valid: false, error: 'This file does not appear to be a valid PDF document.' };
    }
  } catch {
    return { valid: false, error: 'Unable to read the selected PDF file.' };
  }

  return { valid: true };
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Converts a File to a data:application/pdf;base64,... URL with progress callback.
 */
function readFileAsDataUrl(file: File, onProgress?: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = event => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(85, Math.round((event.loaded / event.total) * 85));
        onProgress?.(pct);
      }
    };
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result.startsWith('data:application/pdf;base64,')) {
        const base64Part = result.includes(',') ? result.split(',')[1] : '';
        if (!base64Part) {
          reject(new Error('Could not encode PDF file.'));
          return;
        }
        resolve(`data:application/pdf;base64,${base64Part}`);
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Failed to read PDF file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Converts a base64 PDF data URL into a Blob URL so browsers can preview, open,
 * and download it cleanly (Chrome blocks direct navigation to large data: URLs).
 * Passes through regular http(s) URLs unchanged.
 */
export function createViewableResumeUrl(resumeUrl: string): { url: string; revoke: boolean } {
  if (!resumeUrl) return { url: '', revoke: false };
  if (!resumeUrl.startsWith('data:')) {
    return { url: resumeUrl, revoke: false };
  }
  try {
    const base64 = resumeUrl.split(',')[1];
    if (!base64) return { url: resumeUrl, revoke: false };
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    return { url: URL.createObjectURL(blob), revoke: true };
  } catch {
    return { url: resumeUrl, revoke: false };
  }
}

/**
 * Triggers a clean browser download for both data: URLs and regular http(s) URLs.
 */
export function downloadResumeFile(resumeUrl: string, fileName?: string): void {
  if (!resumeUrl) return;
  const { url, revoke } = createViewableResumeUrl(resumeUrl);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName || 'resume.pdf';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revoke) {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/**
 * Persists resume data and metadata directly onto the existing users/{uid} document
 * in Cloud Firestore (works on the free Spark plan without Firebase Storage).
 */
async function syncResumeMetadataToProfile(
  uid: string,
  meta: ResumeUploadResult
): Promise<{ syncedToCloud: boolean; syncNote?: string }> {
  const existing = mockStore.getStudent(uid);
  if (existing) {
    mockStore.saveProfile({
      ...existing,
      resumeUrl: meta.resumeUrl,
      resumeFileName: meta.resumeFileName,
      resumeFileSize: meta.resumeFileSize,
      resumeUploadedAt: meta.resumeUploadedAt,
      resumeStoragePath: meta.resumeStoragePath
    });
  }

  if (!isFirebaseConfigured() || !db) {
    return { syncedToCloud: false, syncNote: 'Saved locally (Firebase not configured).' };
  }

  if (auth && !auth.currentUser) {
    return {
      syncedToCloud: false,
      syncNote: 'Saved locally on this device. Sign in with Firebase Auth to sync across devices.'
    };
  }

  const docRef = doc(db, 'users', uid);
  try {
    await Promise.race([
      setDoc(
        docRef,
        {
          uid,
          resumeUrl: meta.resumeUrl,
          resumeFileName: meta.resumeFileName,
          resumeFileSize: meta.resumeFileSize,
          resumeUploadedAt: meta.resumeUploadedAt,
          resumeStoragePath: meta.resumeStoragePath,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      ),
      new Promise<void>((_, reject) =>
        setTimeout(() => reject(new Error('TIMEOUT')), 15000)
      )
    ]);
    return { syncedToCloud: true };
  } catch (err: any) {
    const msg = String(err?.message || '').toLowerCase();
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied by Firestore rules. Please sign in as the profile owner.');
    }
    if (msg.includes('maximum size')) {
      throw new Error('This PDF exceeds Firestore document size limits. Please compress it under 650 KB and retry.');
    }
    if (msg === 'timeout' || err?.code === 'unavailable') {
      return {
        syncedToCloud: false,
        syncNote: 'Cloud sync is slow or offline — resume is ready on this device and will sync when you save your profile.'
      };
    }
    throw new Error(err?.message || 'Failed to save resume to Firestore.');
  }
}

/**
 * Uploads (or replaces) the authenticated user's PDF resume directly inside their
 * existing Cloud Firestore profile document (users/{uid}) on the free Spark plan.
 */
export async function uploadUserResume(
  uid: string,
  file: File,
  _existingStoragePath?: string,
  onProgress?: (percent: number) => void
): Promise<ResumeUploadResult> {
  if (!uid) {
    throw new Error('You must be signed in to upload a resume.');
  }

  const validation = await validateResumePdf(file);
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid PDF file.');
  }

  onProgress?.(10);
  const dataUrl = await readFileAsDataUrl(file, onProgress);
  onProgress?.(90);

  const result: ResumeUploadResult = {
    resumeUrl: dataUrl,
    resumeFileName: file.name,
    resumeFileSize: file.size,
    resumeUploadedAt: new Date().toISOString(),
    resumeStoragePath: `firestore:users/${uid}`
  };

  const syncResult = await syncResumeMetadataToProfile(uid, result);
  onProgress?.(100);

  return {
    ...result,
    syncedToCloud: syncResult.syncedToCloud,
    syncNote: syncResult.syncNote
  };
}

/**
 * Deletes the authenticated user's resume data and metadata from their Firestore profile.
 */
export async function deleteUserResume(
  uid: string,
  _profile?: Partial<StudentProfile> | null
): Promise<void> {
  if (!uid) {
    throw new Error('You must be signed in to delete a resume.');
  }

  const clearedMeta: ResumeUploadResult = {
    resumeUrl: '',
    resumeFileName: '',
    resumeFileSize: 0,
    resumeUploadedAt: '',
    resumeStoragePath: ''
  };

  await syncResumeMetadataToProfile(uid, clearedMeta);
}
