import React from 'react';
import { CheckCircle2, AlertCircle, XCircle, UserPlus, Sparkles } from 'lucide-react';
import { SkillGapItem, StudentProfile } from '../../types';
import { Link } from 'react-router-dom';

interface SkillGapCardProps {
  skillGaps: SkillGapItem[];
  onInviteCandidate?: (student: StudentProfile, skill: string) => void;
}

export const SkillGapCard: React.FC<SkillGapCardProps> = ({
  skillGaps,
  onInviteCandidate
}) => {
  const coveredCount = skillGaps.filter(s => s.status === 'covered').length;
  const missingCount = skillGaps.filter(s => s.status === 'missing').length;

  return (
    <div
      className="card-white"
      style={{
        padding: '24px',
        borderRadius: 'var(--radius-xl)'
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        <div>
          <div style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-terracotta)',
            fontWeight: 700
          }}>
            Capability Intelligence
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>
            Team Skill-Gap Analysis
          </h3>
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          fontSize: '12px',
          fontWeight: 600
        }}>
          <span style={{
            backgroundColor: 'var(--accent-sage-subtle)',
            color: 'var(--accent-sage)',
            padding: '4px 10px',
            borderRadius: 'var(--radius-pill)'
          }}>
            {coveredCount} Covered
          </span>
          {missingCount > 0 && (
            <span style={{
              backgroundColor: 'var(--accent-terracotta-subtle)',
              color: 'var(--accent-terracotta)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-pill)'
            }}>
              {missingCount} Missing
            </span>
          )}
        </div>
      </div>

      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.5' }}>
        Automatic audit comparing required project skills with current team members. Students who can fill missing gaps are suggested below.
      </p>

      {/* Skill List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {skillGaps.map(item => {
          const isCovered = item.status === 'covered';
          const isPartial = item.status === 'partially-covered';

          return (
            <div
              key={item.skill}
              style={{
                backgroundColor: 'var(--bg-page-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                border: '1px solid var(--border-light)'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: item.recommendedStudents?.length ? '10px' : '0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {isCovered ? (
                    <CheckCircle2 size={18} style={{ color: 'var(--accent-sage)' }} />
                  ) : isPartial ? (
                    <AlertCircle size={18} style={{ color: 'var(--accent-amber)' }} />
                  ) : (
                    <XCircle size={18} style={{ color: 'var(--accent-terracotta)' }} />
                  )}

                  <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                    {item.skill}
                  </span>
                </div>

                <div style={{ fontSize: '12px' }}>
                  {isCovered ? (
                    <span style={{ color: 'var(--accent-sage)', fontWeight: 600 }}>
                      Covered {item.coveredBy ? `(${item.coveredBy.join(', ')})` : ''}
                    </span>
                  ) : isPartial ? (
                    <span style={{ color: 'var(--accent-amber)', fontWeight: 600 }}>
                      Partially Covered
                    </span>
                  ) : (
                    <span style={{ color: 'var(--accent-terracotta)', fontWeight: 700 }}>
                      Missing Gap
                    </span>
                  )}
                </div>
              </div>

              {/* Recommended students who fill this gap */}
              {!isCovered && item.recommendedStudents && item.recommendedStudents.length > 0 && (
                <div style={{
                  marginTop: '10px',
                  paddingTop: '10px',
                  borderTop: '1px dashed var(--border-light)'
                }}>
                  <div style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Sparkles size={12} style={{ color: 'var(--accent-terracotta)' }} />
                    <span>Recommended candidates who fill this gap:</span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {item.recommendedStudents.map(cand => (
                      <div
                        key={cand.uid}
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid var(--border-light)',
                          borderRadius: 'var(--radius-pill)',
                          padding: '4px 10px 4px 6px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <img
                          src={cand.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                          alt={cand.fullName}
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            objectFit: 'cover'
                          }}
                        />
                        <Link
                          to={`/discover/${cand.uid}`}
                          style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-main)' }}
                        >
                          {cand.fullName}
                        </Link>

                        {onInviteCandidate && (
                          <button
                            onClick={() => onInviteCandidate(cand, item.skill)}
                            style={{
                              color: 'var(--accent-terracotta)',
                              fontWeight: 700,
                              fontSize: '11px',
                              marginLeft: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '2px'
                            }}
                          >
                            <UserPlus size={11} /> Invite
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
