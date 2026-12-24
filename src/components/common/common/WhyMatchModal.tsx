import React from 'react';
import { X, Sparkles, Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { MatchScoreResult } from '../../types';

interface WhyMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: MatchScoreResult;
  targetName: string;
  isTeam?: boolean;
}

export const WhyMatchModal: React.FC<WhyMatchModalProps> = ({
  isOpen,
  onClose,
  result,
  targetName,
  isTeam = false
}) => {
  if (!isOpen) return null;

  const factors = [
    { label: 'Complementary Technical Skills', weight: '30%', score: result.skillScore },
    { label: 'Shared Project Interests', weight: '25%', score: result.interestScore },
    { label: 'Role Alignment & Contribution', weight: '20%', score: result.roleScore },
    { label: 'Availability & Schedule Overlap', weight: '15%', score: result.availabilityScore },
    { label: 'Relevant Project Experience', weight: '10%', score: result.experienceScore }
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(18, 18, 18, 0.65)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-xl)',
          width: '100%',
          maxWidth: '540px',
          padding: '28px',
          boxShadow: 'var(--shadow-dark)',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-page)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)'
          }}
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            backgroundColor: 'var(--accent-terracotta-subtle)',
            color: 'var(--accent-terracotta)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Sparkles size={24} />
          </div>
          <div>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-terracotta)', fontWeight: 700 }}>
              Explainable Compatibility
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>
              Why this match with {targetName}?
            </h3>
          </div>
        </div>

        {/* Big Score Callout */}
        <div style={{
          backgroundColor: 'var(--bg-dark-island)',
          color: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}>
          <div>
            <div style={{ fontSize: '12px', color: '#A9A59E' }}>Calculated Match Score</div>
            <div style={{ fontSize: '36px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.5px' }}>
              {result.score}%
            </div>
          </div>
          <div style={{ maxWidth: '280px', textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: '#E0DDD5' }}>
              Deterministic 5-factor scoring model. No random percentages or black-box predictions.
            </div>
          </div>
        </div>

        {/* Why this match? Concrete explanations */}
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Key Match Factors
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {result.explanations.map((exp, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  backgroundColor: 'var(--bg-page-subtle)',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-light)'
                }}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-terracotta-subtle)',
                  color: 'var(--accent-terracotta)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '1px'
                }}>
                  <Check size={13} strokeWidth={3} />
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-main)', lineHeight: '1.45' }}>
                  {exp}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5-Factor Weighted Score Breakdown Bars */}
        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '12px' }}>
            Weight Breakdown
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {factors.map(f => (
              <div key={f.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {f.label} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({f.weight})</span>
                  </span>
                  <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{f.score}/100</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: 'var(--bg-page)',
                  borderRadius: '9999px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${f.score}%`,
                    height: '100%',
                    backgroundColor: f.score >= 80 ? 'var(--accent-sage)' : (f.score >= 60 ? 'var(--accent-amber)' : 'var(--accent-terracotta)'),
                    borderRadius: '9999px',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Matched & Complementary Skills */}
        {result.matchedSkills.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
              Covered Skills:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {result.matchedSkills.map(sk => (
                <span
                  key={sk}
                  style={{
                    backgroundColor: 'var(--accent-sage-subtle)',
                    color: 'var(--accent-sage)',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 9px',
                    borderRadius: 'var(--radius-pill)'
                  }}
                >
                  ✓ {sk}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer Button */}
        <div style={{ marginTop: '24px', textAlign: 'right' }}>
          <button
            onClick={onClose}
            className="pill-button-dark"
            style={{ width: '100%' }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
