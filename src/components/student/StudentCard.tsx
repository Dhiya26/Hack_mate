import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { StudentProfile, MatchScoreResult, Team } from '../../types';
import { calculateStudentToStudentMatch } from '../../services/firebase/matching';
import { CompatibilityBadge } from '../common/CompatibilityBadge';
import { SkillTag } from '../common/SkillTag';
import { useAuth } from '../../context/AuthContext';
import { MapPin, Briefcase, GraduationCap, Clock, Send, Check, UserPlus, FileText } from 'lucide-react';
import { mockStore } from '../../services/mockStore';
import { ResumePreviewModal } from '../resume/ResumePreviewModal';

interface StudentCardProps {
  student: StudentProfile;
  currentUserProfile?: StudentProfile | null;
  onInvite?: (student: StudentProfile) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  currentUserProfile,
  onInvite
}) => {
  const { studentProfile } = useAuth();
  const activeUser = currentUserProfile || studentProfile;
  const isSelf = activeUser?.uid === student.uid;
  const [resumeOpen, setResumeOpen] = useState(false);

  // Calculate deterministic match score if viewing as a student
  const matchResult: MatchScoreResult | null = activeUser && !isSelf
    ? calculateStudentToStudentMatch(activeUser, student)
    : null;

  return (
    <div
      className="card-white"
      style={{
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        position: 'relative'
      }}
    >
      <div>
        {/* Top Header: Avatar, Name & Match Badge */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <img
              src={
                student.avatarUrl && !student.avatarUrl.includes('dicebear.com')
                  ? student.avatarUrl
                  : isSelf
                    ? '/images/img.jpg'
                    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(student.fullName || student.name || 'Student')}`
              }
              alt={student.fullName}
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid #FFF',
                boxShadow: 'var(--shadow-sm)',
                backgroundColor: '#1E1E1E',
                flexShrink: 0
              }}
            />
            <div>
              <Link
                to={`/discover/${student.uid}`}
                style={{
                  fontSize: '16px',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                  display: 'block'
                }}
              >
                {student.fullName}
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                <GraduationCap size={13} />
                <span>{student.department} • {student.academicYear}</span>
              </div>
            </div>
          </div>

          {/* Match Score Badge or You Badge */}
          {isSelf ? (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--accent-terracotta)',
                backgroundColor: 'var(--accent-terracotta-subtle)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--accent-terracotta)'
              }}
            >
              You
            </span>
          ) : (
            matchResult && (
              <CompatibilityBadge
                result={matchResult}
                targetName={student.fullName}
                size="sm"
              />
            )
          )}
        </div>

        {/* College info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          color: 'var(--text-secondary)',
          marginBottom: '12px'
        }}>
          <MapPin size={13} />
          <span>{student.collegeName || 'Verified University'}</span>
        </div>

        {/* Bio */}
        <p style={{
          fontSize: '13px',
          color: 'var(--text-secondary)',
          lineHeight: '1.5',
          marginBottom: '16px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {student.bio || 'Motivated student seeking hackathon teammates and collaborative innovation projects.'}
        </p>

        {/* Preferred Roles */}
        {student.preferredRoles && student.preferredRoles.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
            <Briefcase size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {student.preferredRoles.map(role => (
                <span
                  key={role}
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'var(--accent-terracotta)',
                    backgroundColor: 'var(--accent-terracotta-subtle)',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-pill)'
                  }}
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Skills List */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
          {(student.skills || []).slice(0, 4).map((skill: any, idx: number) => {
            const skillName = typeof skill === 'string' ? skill : skill?.name || '';
            const skillLevel = typeof skill === 'string' ? 'Intermediate' : skill?.level || 'Intermediate';
            return <SkillTag key={skillName || idx} name={skillName} level={skillLevel} size="sm" />;
          })}
          {(student.skills || []).length > 4 && (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', alignSelf: 'center' }}>
              +{(student.skills || []).length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Card Actions Footer */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '16px',
        borderTop: '1px solid var(--border-light)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-muted)' }}>
          <Clock size={12} />
          <span>{student.availability?.status || 'Available'} ({student.availability?.hoursPerWeek || 10}h/wk)</span>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {student.resumeUrl && (
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              title={`View ${student.fullName}'s Resume (PDF)`}
              aria-label={`View ${student.fullName}'s Resume`}
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                border: '1px solid var(--border-light)',
                backgroundColor: '#FFFFFF',
                color: '#121212',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              <FileText size={14} />
            </button>
          )}
          <Link
            to={`/discover/${student.uid}`}
            className="pill-button-outline"
            style={{ fontSize: '12px', padding: '6px 14px' }}
          >
            Profile
          </Link>
          
          {isSelf ? (
            <Link
              to="/profile/edit"
              className="pill-button-primary"
              style={{ fontSize: '12px', padding: '6px 14px', textDecoration: 'none' }}
            >
              Edit
            </Link>
          ) : (
            onInvite && (
              <button
                onClick={() => onInvite(student)}
                className="pill-button-primary"
                style={{ fontSize: '12px', padding: '6px 14px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <UserPlus size={13} />
                <span>Invite</span>
              </button>
            )
          )}
        </div>
      </div>

      {student.resumeUrl && (
        <ResumePreviewModal
          isOpen={resumeOpen}
          onClose={() => setResumeOpen(false)}
          resumeUrl={student.resumeUrl}
          fileName={student.resumeFileName}
          ownerName={student.fullName}
        />
      )}
    </div>
  );
};
