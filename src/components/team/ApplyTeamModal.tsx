import React, { useState } from 'react';
import { X, Send, Sparkles, AlertCircle } from 'lucide-react';
import { Team, StudentProfile, MatchScoreResult } from '../../types';
import { calculateStudentToTeamMatch } from '../../services/firebase/matching';
import { submitApplication } from '../../services/firebase/applications';
import confetti from 'canvas-confetti';

interface ApplyTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  team: Team;
  applicant: StudentProfile;
  onSuccess?: () => void;
}

export const ApplyTeamModal: React.FC<ApplyTeamModalProps> = ({
  isOpen,
  onClose,
  team,
  applicant,
  onSuccess
}) => {
  const openRoles = (team.openRoles || []).filter(r => r.status === 'open');
  const [selectedRole, setSelectedRole] = useState<string>(openRoles[0]?.id || 'custom');
  const [customRoleTitle, setCustomRoleTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isLeader = team.createdBy === applicant.uid || (Boolean(team.creatorName && applicant.fullName && team.creatorName.toLowerCase() === applicant.fullName.toLowerCase()));
  const isMember = isLeader || (team.memberIds || []).includes(applicant.uid) || (team.members || []).some(m => m.userId === applicant.uid);

  const matchResult: MatchScoreResult = calculateStudentToTeamMatch(applicant, team);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMember) {
      setError('You are already the leader or a member of this squad and cannot apply.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const roleObj = openRoles.find(r => r.id === selectedRole);
      const roleTitle = roleObj ? roleObj.title : (customRoleTitle || 'General Contributor');

      await submitApplication(
        team.id,
        team.name,
        applicant,
        selectedRole,
        roleTitle,
        message,
        matchResult.score
      );

      // Trigger celebratory confetti!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Ignore if confetti not supported
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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
          maxWidth: '520px',
          padding: '28px',
          boxShadow: 'var(--shadow-dark)',
          position: 'relative'
        }}
        onClick={e => e.stopPropagation()}
      >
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

        <div style={{ marginBottom: '18px' }}>
          <div style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-terracotta)',
            fontWeight: 700
          }}>
            Join the Sprint
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>
            Apply to {team.name}
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {team.projectTitle}
          </p>
        </div>

        {/* Calculated Compatibility Callout */}
        <div style={{
          backgroundColor: 'var(--bg-page-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid var(--border-light)',
          marginBottom: '20px'
        }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Your Compatibility</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
              {matchResult.score}% Match Score
            </div>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--accent-sage)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sparkles size={14} /> Strong Alignment
          </div>
        </div>

        {isMember && (
          <div style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#B91C1C',
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <AlertCircle size={16} />
            <span>You are already the leader or an active member of this squad and cannot apply.</span>
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FCA5A5',
            color: '#B91C1C',
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Select Open Role */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
              Select Open Position
            </label>
            {openRoles.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {openRoles.map(role => (
                  <label
                    key={role.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: selectedRole === role.id ? '2px solid var(--accent-terracotta)' : '1px solid var(--border-light)',
                      backgroundColor: selectedRole === role.id ? 'var(--accent-terracotta-subtle)' : '#FFFFFF',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="openRole"
                      value={role.id}
                      checked={selectedRole === role.id}
                      onChange={() => setSelectedRole(role.id)}
                      style={{ marginTop: '3px' }}
                    />
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                        {role.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {role.description}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <div>
                <input
                  type="text"
                  placeholder="e.g. Lead Frontend Engineer"
                  value={customRoleTitle}
                  onChange={e => setCustomRoleTitle(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px'
                  }}
                />
              </div>
            )}
          </div>

          {/* Note to Team Leader */}
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
              Note to Team Leader (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Introduce yourself, mention relevant projects or tools you've used, and what you'd like to build."
              value={message}
              onChange={e => setMessage(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
                fontSize: '13px',
                resize: 'none'
              }}
            />
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              className="pill-button-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isMember}
              className="pill-button-primary"
            >
              <Send size={14} />
              <span>{submitting ? 'Submitting...' : isMember ? 'Already in Squad' : 'Send Application'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
