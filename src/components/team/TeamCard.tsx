import React from 'react';
import { Link } from 'react-router-dom';
import { Team, StudentProfile, MatchScoreResult } from '../../types';
import { calculateStudentToTeamMatch } from '../../services/firebase/matching';
import { CompatibilityBadge } from '../common/CompatibilityBadge';
import { SkillTag } from '../common/SkillTag';
import { useAuth } from '../../context/AuthContext';
import { Users, ArrowRight, Calendar, Sparkles } from 'lucide-react';

interface TeamCardProps {
  team: Team;
  currentUserProfile?: StudentProfile | null;
  onApply?: (team: Team) => void;
}

export const TeamCard: React.FC<TeamCardProps> = ({
  team,
  currentUserProfile,
  onApply
}) => {
  const { studentProfile } = useAuth();
  const activeUser = currentUserProfile || studentProfile;

  // Calculate deterministic match score if student is logged in
  const matchResult: MatchScoreResult | null = activeUser
    ? calculateStudentToTeamMatch(activeUser, team)
    : null;

  const openRoles = (team.openRoles || []).filter(r => r.status === 'open');
  const spotsLeft = Math.max(0, (team.teamSizeLimit || 4) - (team.memberCount || 1));

  return (
    <div
      className="card-white"
      style={{
        padding: '26px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        borderRadius: 'var(--radius-lg)'
      }}
    >
      <div>
        {/* Top Tags & Compatibility Score */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '14px'
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            <span style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--accent-terracotta)',
              backgroundColor: 'var(--accent-terracotta-subtle)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-pill)'
            }}>
              {team.category || 'PROJECT'}
            </span>
            {team.hackathonName && (
              <span style={{
                fontSize: '10px',
                fontWeight: 600,
                color: 'var(--text-muted)',
                backgroundColor: 'var(--bg-page)',
                padding: '3px 8px',
                borderRadius: 'var(--radius-pill)'
              }}>
                {team.hackathonName}
              </span>
            )}
          </div>

          {matchResult && (
            <CompatibilityBadge
              result={matchResult}
              targetName={team.name}
              isTeam={true}
              size="sm"
            />
          )}
        </div>

        {/* Project Title & Name */}
        <Link to={`/teams/${team.id}`} style={{ textDecoration: 'none' }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: 800,
            color: 'var(--text-main)',
            letterSpacing: '-0.3px',
            marginBottom: '4px'
          }}>
            {team.name}
          </h3>
          <div style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            marginBottom: '10px'
          }}>
            {team.projectTitle}
          </div>
        </Link>

        {/* Description */}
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
          {team.description}
        </p>

        {/* Looking For / Open Roles */}
        <div style={{
          backgroundColor: 'var(--bg-page-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '10px 12px',
          marginBottom: '16px',
          border: '1px solid var(--border-light)'
        }}>
          <div style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--text-muted)',
            marginBottom: '4px'
          }}>
            Open Roles:
          </div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-main)' }}>
            {openRoles.length > 0
              ? openRoles.map(r => r.title).join(' • ')
              : 'Team currently full'}
          </div>
        </div>

        {/* Required Skills Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '18px' }}>
          {(team.requiredSkills || []).slice(0, 4).map(skill => (
            <SkillTag key={skill} name={skill} size="sm" />
          ))}
          {(team.requiredSkills || []).length > 4 && (
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', alignSelf: 'center' }}>
              +{(team.requiredSkills || []).length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Footer: Member Avatars & CTA */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '16px',
        borderTop: '1px solid var(--border-light)'
      }}>
        {/* Avatars Stack & Spots */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', marginLeft: '6px' }}>
            {(team.members || []).slice(0, 3).map((m, idx) => (
              <img
                key={m.userId || idx}
                src={m.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                alt={m.fullName}
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #FFF',
                  marginLeft: '-6px'
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>
            {team.memberCount}/{team.teamSizeLimit || 4} members ({spotsLeft} spots)
          </span>
        </div>

        {/* View Project Link */}
        <Link
          to={`/teams/${team.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '13px',
            fontWeight: 700,
            color: 'var(--text-main)',
            textDecoration: 'none'
          }}
        >
          <span>View Project</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};
