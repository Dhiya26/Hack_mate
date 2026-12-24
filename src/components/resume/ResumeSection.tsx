import React, { useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Eye,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Download
} from 'lucide-react';
import { ExtractedResumeData, StudentProfile } from '../../types';
import {
  deleteUserResume,
  downloadResumeFile,
  formatFileSize,
  uploadUserResume,
  validateResumePdf
} from '../../services/firebase/resumes';
import { parseResumePdf } from '../../services/resumeParser';
import { ResumePreviewModal } from './ResumePreviewModal';
import { ResumeReviewModal } from './ResumeReviewModal';

interface ResumeSectionProps {
  profile: StudentProfile;
  isOwner: boolean;
  onProfileUpdated: (updated: StudentProfile) => void;
  saveProfileChanges: (updates: Partial<StudentProfile>) => Promise<StudentProfile>;
}

export const ResumeSection: React.FC<ResumeSectionProps> = ({
  profile,
  isOwner,
  onProfileUpdated,
  saveProfileChanges
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [extracting, setExtracting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedResumeData | null>(null);

  const hasResume = Boolean(profile.resumeUrl);

  // For peers viewing someone else's profile: show section only when a resume exists
  if (!isOwner && !hasResume) {
    return null;
  }

  const handleTriggerUpload = () => {
    setErrorMessage(null);
    setStatusMessage(null);
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file || !isOwner) return;

    setErrorMessage(null);
    setStatusMessage(null);

    const validation = await validateResumePdf(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please select a valid PDF file (max 650 KB).');
      return;
    }

    const isReplace = hasResume;
    setUploading(true);
    setUploadProgress(5);

    try {
      // Run PDF upload and text extraction together so the review modal opens immediately after upload
      const uploadPromise = uploadUserResume(
        profile.uid,
        file,
        profile.resumeStoragePath,
        pct => setUploadProgress(pct)
      );

      setExtracting(true);
      const parsePromise = parseResumePdf(file).catch(err => {
        console.warn('Resume extraction note:', err);
        return null;
      });

      const [uploadResult, parsed] = await Promise.all([uploadPromise, parsePromise]);

      const updatedProfile: StudentProfile = {
        ...profile,
        resumeUrl: uploadResult.resumeUrl,
        resumeFileName: uploadResult.resumeFileName,
        resumeFileSize: uploadResult.resumeFileSize,
        resumeUploadedAt: uploadResult.resumeUploadedAt,
        resumeStoragePath: uploadResult.resumeStoragePath
      };
      onProfileUpdated(updatedProfile);
      setStatusMessage(
        uploadResult.syncNote
          ? uploadResult.syncNote
          : isReplace
            ? 'Resume replaced successfully.'
            : 'Resume uploaded successfully.'
      );

      if (parsed) {
        setExtractedData(parsed);
        setReviewOpen(true);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Resume upload failed. Please try again.');
    } finally {
      setUploading(false);
      setExtracting(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteResume = async () => {
    if (!isOwner) return;
    setDeleting(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      await deleteUserResume(profile.uid, profile);
      const updatedProfile: StudentProfile = {
        ...profile,
        resumeUrl: '',
        resumeFileName: '',
        resumeFileSize: 0,
        resumeUploadedAt: '',
        resumeStoragePath: ''
      };
      onProfileUpdated(updatedProfile);
      setConfirmDelete(false);
      setExtractedData(null);
      setStatusMessage('Resume removed from your profile.');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not delete resume. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleApplyExtracted = async (updates: Partial<StudentProfile>) => {
    const updated = await saveProfileChanges({
      ...profile,
      ...updates,
      resumeUrl: profile.resumeUrl,
      resumeFileName: profile.resumeFileName,
      resumeFileSize: profile.resumeFileSize,
      resumeUploadedAt: profile.resumeUploadedAt,
      resumeStoragePath: profile.resumeStoragePath
    });
    onProfileUpdated(updated);
    setStatusMessage('Selected resume details saved to your profile.');
  };

  const uploadedDateLabel = (() => {
    if (!profile.resumeUploadedAt) return '';
    const d = new Date(profile.resumeUploadedAt);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  })();

  return (
    <div className="card-white" style={{ padding: '28px', borderRadius: 'var(--radius-lg)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={18} style={{ color: 'var(--text-main)' }} />
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
            Resume
          </h3>
        </div>
        {hasResume && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '10px',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: '#166534',
              backgroundColor: '#DCFCE7',
              padding: '3px 9px',
              borderRadius: 'var(--radius-pill)'
            }}
          >
            <CheckCircle2 size={11} />
            <span>Uploaded</span>
          </span>
        )}
      </div>

      {/* Hidden PDF File Input */}
      {isOwner && (
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileSelected}
          style={{ display: 'none' }}
          aria-label="Upload PDF resume"
        />
      )}

      {/* Status / Error Alerts */}
      {errorMessage && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#991B1B',
            fontSize: '12px',
            marginBottom: '14px'
          }}
        >
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && !errorMessage && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            fontSize: '12px',
            marginBottom: '14px'
          }}
        >
          <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Uploading Progress State */}
      {uploading && (
        <div
          style={{
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '14px',
            backgroundColor: 'var(--bg-page-subtle)',
            marginBottom: '14px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
              {extracting ? 'Uploading & extracting details...' : 'Uploading PDF...'}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{uploadProgress}%</span>
          </div>
          <div style={{ height: '5px', backgroundColor: 'var(--border-light)', borderRadius: '999px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${uploadProgress}%`,
                backgroundColor: '#121212',
                transition: 'width 0.15s ease'
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      {hasResume ? (
        <div
          style={{
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            backgroundColor: 'var(--bg-page-subtle)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#121212',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <FileText size={18} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                title={profile.resumeFileName || 'resume.pdf'}
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {profile.resumeFileName || 'resume.pdf'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                {[formatFileSize(profile.resumeFileSize), uploadedDateLabel ? `Uploaded ${uploadedDateLabel}` : 'PDF Document']
                  .filter(Boolean)
                  .join(' • ')}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              style={{
                padding: '7px 14px',
                fontSize: '12px',
                fontWeight: 600,
                borderRadius: 'var(--radius-pill)',
                backgroundColor: '#121212',
                color: '#FFFFFF',
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <Eye size={13} />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={() => downloadResumeFile(profile.resumeUrl || '', profile.resumeFileName)}
              className="pill-button-outline"
              style={{
                padding: '6px 13px',
                fontSize: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer'
              }}
            >
              <Download size={13} />
              <span>Download</span>
            </button>

            {isOwner && (
              <>
                <button
                  type="button"
                  disabled={uploading || deleting}
                  onClick={handleTriggerUpload}
                  className="pill-button-outline"
                  style={{
                    padding: '6px 13px',
                    fontSize: '12px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: uploading || deleting ? 'not-allowed' : 'pointer'
                  }}
                >
                  <RefreshCw size={13} />
                  <span>Replace</span>
                </button>

                {extractedData && (
                  <button
                    type="button"
                    disabled={uploading || deleting}
                    onClick={() => setReviewOpen(true)}
                    className="pill-button-outline"
                    style={{
                      padding: '6px 13px',
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    <Sparkles size={13} />
                    <span>Review Extracted</span>
                  </button>
                )}

                {!confirmDelete ? (
                  <button
                    type="button"
                    disabled={uploading || deleting}
                    onClick={() => setConfirmDelete(true)}
                    style={{
                      padding: '6px 13px',
                      fontSize: '12px',
                      fontWeight: 600,
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: 'transparent',
                      color: '#B91C1C',
                      border: '1px solid #FECACA',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: uploading || deleting ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDeleteResume}
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: 700,
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: '#B91C1C',
                        color: '#FFFFFF',
                        border: 'none',
                        cursor: deleting ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {deleting ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => setConfirmDelete(false)}
                      className="pill-button-outline"
                      style={{ padding: '6px 10px', fontSize: '12px' }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            border: '1px dashed var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '22px 16px',
            textAlign: 'center',
            backgroundColor: 'var(--bg-page-subtle)'
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 10px auto',
              color: 'var(--text-main)'
            }}
          >
            <FileText size={18} />
          </div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
            No resume uploaded yet
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '4px 0 14px 0', lineHeight: '1.5' }}>
            Upload a PDF (max 650 KB) to share on Discover and auto-fill profile fields for your review.
          </p>
          <button
            type="button"
            disabled={uploading}
            onClick={handleTriggerUpload}
            style={{
              padding: '9px 18px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: 'var(--radius-pill)',
              backgroundColor: '#121212',
              color: '#FFFFFF',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              cursor: uploading ? 'not-allowed' : 'pointer'
            }}
          >
            <Upload size={14} />
            <span>{uploading ? 'Uploading...' : 'Upload PDF Resume'}</span>
          </button>
        </div>
      )}

      {/* Preview Modal */}
      <ResumePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        resumeUrl={profile.resumeUrl || ''}
        fileName={profile.resumeFileName}
        ownerName={profile.fullName || profile.name}
      />

      {/* Extraction Review Modal */}
      {isOwner && (
        <ResumeReviewModal
          isOpen={reviewOpen}
          onClose={() => setReviewOpen(false)}
          extracted={extractedData}
          currentProfile={profile}
          onApply={handleApplyExtracted}
        />
      )}
    </div>
  );
};
