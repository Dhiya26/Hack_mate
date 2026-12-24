import React, { useEffect, useState } from 'react';
import { X, ExternalLink, Download, FileText } from 'lucide-react';
import { createViewableResumeUrl, downloadResumeFile } from '../../services/firebase/resumes';

interface ResumePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeUrl: string;
  fileName?: string;
  ownerName?: string;
}

export const ResumePreviewModal: React.FC<ResumePreviewModalProps> = ({
  isOpen,
  onClose,
  resumeUrl,
  fileName,
  ownerName
}) => {
  const [viewUrl, setViewUrl] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !resumeUrl) {
      setViewUrl('');
      return;
    }
    const { url, revoke } = createViewableResumeUrl(resumeUrl);
    setViewUrl(url);
    return () => {
      if (revoke) URL.revokeObjectURL(url);
    };
  }, [isOpen, resumeUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !resumeUrl) return null;

  const title = ownerName ? `${ownerName}'s Resume` : 'Resume Preview';
  const displayFileName = fileName || 'resume.pdf';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(18, 18, 18, 0.72)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '920px',
          height: '88vh',
          maxHeight: '860px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-light)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-light)',
            backgroundColor: '#FAF7F2',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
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
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>
                {title}
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '340px'
                }}
              >
                {displayFileName}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a
              href={viewUrl || resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-button-outline"
              style={{
                padding: '7px 14px',
                fontSize: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                textDecoration: 'none'
              }}
            >
              <ExternalLink size={13} />
              <span>Open</span>
            </a>
            <button
              type="button"
              onClick={() => downloadResumeFile(resumeUrl, displayFileName)}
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
              <Download size={13} />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1px solid var(--border-light)',
                backgroundColor: '#FFFFFF',
                color: 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer */}
        <div style={{ flex: 1, backgroundColor: '#F4EFE6', position: 'relative' }}>
          {viewUrl && (
            <iframe
              src={viewUrl}
              title={displayFileName}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block'
              }}
            />
          )}
        </div>

        {/* Mobile fallback footer */}
        <div
          style={{
            padding: '10px 16px',
            borderTop: '1px solid var(--border-light)',
            backgroundColor: '#FAF7F2',
            fontSize: '11px',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <span>If the PDF preview does not display on your device, use Open or Download above.</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>PDF</span>
        </div>
      </div>
    </div>
  );
};
