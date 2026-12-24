import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockStore } from '../services/mockStore';
import { calculateStudentToTeamMatch } from '../services/firebase/matching';
import { analyzeTeamSkillGaps, getTeam } from '../services/firebase/teams';
import { getAllStudentProfiles } from '../services/firebase/profiles';
import { getTeamApplications } from '../services/firebase/applications';
import { CompatibilityBadge } from '../components/common/CompatibilityBadge';
import { SkillTag } from '../components/common/SkillTag';
import { SkillGapCard } from '../components/team/SkillGapCard';
import { ApplyTeamModal } from '../components/team/ApplyTeamModal';
import { InviteStudentModal } from '../components/team/InviteStudentModal';
import { StudentProfile, Team } from '../types';
import { 
  Users, 
  Calendar, 
  MapPin, 
  Send, 
  ShieldCheck, 
  Settings, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  MessageSquare
} from 'lucide-react';

export const TeamDetailPage: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { currentUser, studentProfile } = useAuth();

  const [team, setTeam] = useState<Team | null>(() => mockStore.getTeam(teamId || '') || null);
  const [allStudents, setAllStudents] = useState<StudentProfile[]>(() => mockStore.getAllStudents());
  const [pendingAppsCount, setPendingAppsCount] = useState<number>(0);

  useEffect(() => {
    if (teamId) {
      getTeam(teamId).then(t => {
        if (t) setTeam(t);
      });
      getAllStudentProfiles().then(students => {
        if (students && students.length > 0) setAllStudents(students);
      });
      getTeamApplications(teamId).then(apps => {
        const pending = (apps || []).filter(a => a.status === 'pending');
        setPendingAppsCount(pending.length);
      });
    }
  }, [teamId]);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [candidateToInvite, setCandidateToInvite] = useState<StudentProfile | null>(null);
  const [suggestedSkill, setSuggestedSkill] = useState<string | undefined>(undefined);

  if (!team) {
    return (
      <div className="container-custom" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700 }}>Team Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          This team repository may have been removed or set to private.
        </p>
        <Link to="/teams" className="pill-button-primary" style={{ marginTop: '20px', display: 'inline-flex' }}>
          Back to Teams
        </Link>
      </div>
    );
  }

  const currentUid = studentProfile?.uid || currentUser?.uid;
  const currentEmail = studentProfile?.email || currentUser?.email;
  const currentName = studentProfile?.fullName || currentUser?.displayName;

  const isLeader = Boolean(
    (currentUid && team.createdBy && currentUid === team.createdBy) ||
    (currentEmail && team.createdBy && currentEmail === team.createdBy) ||
    (currentName && team.creatorName && currentName.toLowerCase() === team.creatorName.toLowerCase()) ||
    (team.members || []).some(m => (m.userId === currentUid || (currentName && m.fullName && m.fullName.toLowerCase() === currentName.toLowerCase())) && m.membershipRole === 'leader')
  );

  const isMember = isLeader || Boolean(
    (currentUid && (team.memberIds || []).includes(currentUid)) ||
    (team.members || []).some(m => m.userId === currentUid || (currentName && m.fullName && m.fullName.toLowerCase() === currentName.toLowerCase()))
  );

  const matchResult = studentProfile && !isMember
    ? calculateStudentToTeamMatch(studentProfile, team)
    : null;

  // Real Team Skill Gap Analysis
  const skillGaps = analyzeTeamSkillGaps(team, allStudents);

  const spotsLeft = Math.max(0, (team.teamSizeLimit || 4) - (team.memberCount || 1));
  const openRoles = (team.openRoles || []).filter(r => r.status === 'open');

  const handleInviteCandidate = (student: StudentProfile, skill: string) => {
    setCandidateToInvite(student);
    setSuggestedSkill(skill);
    setInviteModalOpen(true);
  };

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px' }}>
      
      {/* Team Header Island */}
      <div
        className="card-dark"
        style={{
          padding: '40px',
          borderRadius: 'var(--radius-xl)',
          marginBottom: '36px',
          position: 'relative'
        }}
      >
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px'
        }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--accent-terracotta)',
              marginBottom: '10px'
            }}>
              <span>{team.category}</span>
              {team.hackathonName && (
                <>
                  <span>•</span>
                  <span style={{ color: '#E0DDD5' }}>{team.hackathonName}</span>
                </>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#FAF7F2' }}>
                {team.name}
              </h1>
              {matchResult && (
                <CompatibilityBadge
                  result={matchResult}
                  targetName={team.name}
                  isTeam={true}
                  size="md"
                />
              )}
            </div>

            <p style={{ fontSize: '15px', color: '#D4CFC6', marginTop: '6px', maxWidth: '640px', fontWeight: 500 }}>
              {team.projectTitle}
            </p>

            <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#A9A59E', marginTop: '14px', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Users size={15} /> {team.memberCount}/{team.teamSizeLimit || 4} Members ({spotsLeft} spots open)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={15} /> {team.collegeName || 'Verified College'}
              </span>
              {team.applicationDeadline && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Calendar size={15} /> Sprints start {team.applicationDeadline}
                </span>
              )}
            </div>
          </div>

          {/* Action Header */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            {isLeader ? (
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--accent-terracotta)',
                  backgroundColor: 'var(--accent-terracotta-subtle)',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <ShieldCheck size={15} />
                  <span>Team Leader</span>
                </span>
                <Link
                  to={`/chats/${team.id}`}
                  className="pill-button-dark"
                  style={{ padding: '10px 18px', fontSize: '13px', gap: '6px' }}
                >
                  <MessageSquare size={15} />
                  <span>Squad Chat</span>
                </Link>
                <Link
                  to={`/teams/${team.id}/manage`}
                  className="pill-button-primary"
                  style={{ padding: '10px 22px', fontSize: '13px' }}
                >
                  <Settings size={15} />
                  <span>Manage Team & Applications</span>
                </Link>
              </div>
            ) : isMember ? (
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Link
                  to={`/chats/${team.id}`}
                  className="pill-button-primary"
                  style={{ padding: '10px 20px', fontSize: '13px', gap: '6px' }}
                >
                  <MessageSquare size={15} />
                  <span>Open Squad Chat</span>
                </Link>
                <div style={{
                  backgroundColor: 'rgba(56, 102, 65, 0.2)',
                  color: '#A7F3D0',
                  border: '1px solid rgba(56, 102, 65, 0.4)',
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <CheckCircle2 size={16} />
                  <span>Team Member</span>
                </div>
              </div>
            ) : spotsLeft > 0 ? (
              <button
                onClick={() => setApplyModalOpen(true)}
                className="pill-button-primary"
                style={{ padding: '12px 26px', fontSize: '14px' }}
              >
                <Send size={15} />
                <span>Apply to Join Team</span>
              </button>
            ) : (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#FFF',
                padding: '8px 16px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '13px'
              }}>
                Team Roster Full
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Team Leader Applications Alert Banner */}
      {isLeader && pendingAppsCount > 0 && (
        <div style={{
          backgroundColor: 'rgba(194, 65, 12, 0.12)',
          border: '1px solid rgba(194, 65, 12, 0.35)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 20px',
          marginBottom: '28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '18px' }}>📢</span>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#FAF7F2' }}>
                You have {pendingAppsCount} pending candidate application{pendingAppsCount > 1 ? 's' : ''}!
              </div>
              <div style={{ fontSize: '12px', color: '#D4CFC6' }}>
                Candidates applied to join this sprint. Review and intimate candidates.
              </div>
            </div>
          </div>
          <Link
            to={`/teams/${team.id}/manage`}
            className="pill-button-primary"
            style={{ padding: '8px 18px', fontSize: '12px' }}
          >
            Review Applications →
          </Link>
        </div>
      )}

      {/* Main Grid: Overview, Members & Skill-Gap Analysis */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 0.8fr',
        gap: '32px'
      }} className="team-detail-grid">
        
        {/* Left Column: Description, Open Roles & Members */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* Project Overview */}
          <div className="card-white" style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>
              Project Architecture & Vision
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.65' }}>
              {team.description}
            </p>
          </div>

          {/* Open Roles Card */}
          <div className="card-white" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>
                Open Positions ({openRoles.length})
              </h3>
              {!isMember && !isLeader && spotsLeft > 0 && (
                <button
                  onClick={() => setApplyModalOpen(true)}
                  style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-terracotta)' }}
                >
                  Apply Now →
                </button>
              )}
            </div>

            {openRoles.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {openRoles.map(role => (
                  <div
                    key={role.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '16px',
                      backgroundColor: 'var(--bg-page-subtle)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>
                        {role.title}
                      </h4>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: 'var(--accent-sage)',
                        backgroundColor: 'var(--accent-sage-subtle)',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-pill)'
                      }}>
                        {role.positionsAvailable} Position Available
                      </span>
                    </div>

                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: '1.5' }}>
                      {role.description}
                    </p>

                    {role.requiredSkills && role.requiredSkills.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                        {role.requiredSkills.map(sk => (
                          <SkillTag key={sk} name={sk} size="sm" />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                All positions are currently filled.
              </p>
            )}
          </div>

          {/* Current Team Members */}
          <div className="card-white" style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
              Current Squad Members ({(team.members || []).length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(team.members || []).map(member => (
                <div
                  key={member.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-page-subtle)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                      alt={member.fullName}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        objectFit: 'cover'
                      }}
                    />
                    <div>
                      <Link
                        to={`/discover/${member.userId}`}
                        style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}
                      >
                        {member.fullName}
                      </Link>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {member.role || 'Member'}
                      </div>
                    </div>
                  </div>

                  {member.membershipRole === 'leader' ? (
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--accent-terracotta)',
                      backgroundColor: 'var(--accent-terracotta-subtle)',
                      padding: '3px 9px',
                      borderRadius: 'var(--radius-pill)'
                    }}>
                      Leader
                    </span>
                  ) : (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Joined {member.joinedAt?.slice(0, 10) || 'Recently'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Skill-Gap Analysis Card */}
        <div>
          <SkillGapCard
            skillGaps={skillGaps}
            onInviteCandidate={handleInviteCandidate}
          />
        </div>

      </div>

      {/* Apply Modal */}
      {studentProfile && (
        <ApplyTeamModal
          isOpen={applyModalOpen}
          onClose={() => setApplyModalOpen(false)}
          team={team}
          applicant={studentProfile}
        />
      )}

      {/* Invite Modal */}
      {candidateToInvite && (
        <InviteStudentModal
          isOpen={inviteModalOpen}
          onClose={() => {
            setInviteModalOpen(false);
            setCandidateToInvite(null);
          }}
          candidate={candidateToInvite}
          suggestedSkill={suggestedSkill}
        />
      )}

      <style>{`
        @media (max-width: 900px) {
          .team-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
