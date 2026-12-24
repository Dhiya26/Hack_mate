import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockStore } from '../services/mockStore';
import { getStudentProfile } from '../services/firebase/profiles';
import { calculateStudentToStudentMatch } from '../services/firebase/matching';
import { CompatibilityBadge } from '../components/common/CompatibilityBadge';
import { InviteStudentModal } from '../components/team/InviteStudentModal';
import { ResumeSection } from '../components/resume/ResumeSection';
import { StudentProfile } from '../types';
import { 
  GraduationCap, 
  MapPin, 
  Clock, 
  Briefcase, 
  Trophy, 
  Code, 
  ExternalLink, 
  Send, 
  Edit3, 
  Linkedin, 
  Mail, 
  CheckCircle2, 
  Sparkles,
  Building2,
  FolderGit2,
  UserPlus
} from 'lucide-react';

export const StudentProfilePage: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const { currentUser, studentProfile, updateProfile, refreshProfile } = useAuth();

  // If no studentId provided in route, default to logged-in user's profile
  const targetId = studentId || studentProfile?.uid || currentUser?.uid;
  const [fetchedProfile, setProfile] = useState<StudentProfile | null>(() => {
    if (!targetId) return null;
    if (studentProfile && studentProfile.uid === targetId) return studentProfile;
    return mockStore.getStudent(targetId) || null;
  });

  useEffect(() => {
    if (targetId) {
      if (studentProfile && studentProfile.uid === targetId) {
        setProfile(studentProfile);
      } else {
        getStudentProfile(targetId).then(p => {
          if (p) setProfile(p);
        });
      }
    }
  }, [targetId, studentProfile]);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  // When viewing own profile (/profile) before onboarding is saved, show a starter profile
  // backed by Firebase Auth so users can upload a resume or complete their profile immediately.
  const profile: StudentProfile | null =
    fetchedProfile ||
    (!studentId && currentUser
      ? {
          uid: currentUser.uid,
          name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Student',
          fullName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Student',
          email: currentUser.email || '',
          year: '1st Year',
          academicYear: '1st Year',
          department: 'BE Computer Science and Engineering',
          skills: [],
          projects: [],
          experiences: [],
          onboardingCompleted: false
        }
      : null);

  if (!profile) {
    return (
      <div className="container-custom" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700 }}>Student Profile Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          The requested student profile could not be located or may be set to private.
        </p>
        <Link to="/discover" className="pill-button-primary" style={{ marginTop: '20px', display: 'inline-flex' }}>
          Back to Directory
        </Link>
      </div>
    );
  }

  const isSelf = Boolean(
    (studentProfile?.uid && studentProfile.uid === profile.uid) ||
    (currentUser?.uid && currentUser.uid === profile.uid)
  );
  const matchResult = studentProfile && !isSelf
    ? calculateStudentToStudentMatch(studentProfile, profile)
    : null;

  const displayName = profile.name || profile.fullName || 'Student';
  const displayYear = profile.year || profile.academicYear || '1st Year';
  const displayDepartment = profile.department || 'Engineering';
  const displayEmail = profile.email || '';
  const displayLinkedin = profile.linkedinUrl || '';
  const displayBio = profile.bio || profile.aboutMe || '';
  const skillsList = profile.skills || [];
  const projectsList = profile.projects || [];
  const experiencesList = profile.experiences || [];

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px' }}>
      
      {/* ======================================================== */}
      {/* SUCCESS CONFIRMATION BANNER FOR LOGGED-IN STUDENT        */}
      {/* ======================================================== */}
      {isSelf && (
        profile.onboardingCompleted ? (
          <div style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #10B981',
            borderRadius: 'var(--radius-lg)',
            padding: '14px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={20} style={{ color: '#059669', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#065F46' }}>
                  Profile Submitted & Live
                </div>
                <div style={{ fontSize: '12px', color: '#047857', marginTop: '2px' }}>
                  Your profile is active, synced, and discoverable in the HackMate directory.
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link
                to="/discover"
                className="pill-button-outline"
                style={{ padding: '8px 16px', fontSize: '12px', backgroundColor: '#FFFFFF', textDecoration: 'none' }}
              >
                View in Directory
              </Link>
              <Link
                to="/profile/edit"
                className="pill-button-primary"
                style={{ padding: '8px 16px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
              >
                <Edit3 size={13} />
                <span>Edit Profile</span>
              </Link>
            </div>
          </div>
        ) : (
          <div style={{
            backgroundColor: '#FEF3C7',
            border: '1px solid #F59E0B',
            borderRadius: 'var(--radius-lg)',
            padding: '14px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#92400E' }}>
                Complete Your Profile
              </div>
              <div style={{ fontSize: '12px', color: '#B45309', marginTop: '2px' }}>
                Fill in your details or upload your PDF resume below to auto-populate your profile.
              </div>
            </div>
            <Link
              to="/onboarding"
              className="pill-button-primary"
              style={{ padding: '8px 16px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
            >
              <Edit3 size={13} />
              <span>Set Up Profile</span>
            </Link>
          </div>
        )
      )}

      {/* ======================================================== */}
      {/* PROFILE HEADER ISLAND                                    */}
      {/* ======================================================== */}
      <div
        className="card-dark"
        style={{
          padding: '40px',
          borderRadius: 'var(--radius-xl)',
          marginBottom: '32px',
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
          {/* Avatar and Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            <img
              src={
                profile.avatarUrl && !profile.avatarUrl.includes('dicebear.com')
                  ? profile.avatarUrl
                  : isSelf
                    ? '/images/img.jpg'
                    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`
              }
              alt={displayName}
              style={{
                width: '96px',
                height: '96px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid rgba(255, 255, 255, 0.2)',
                boxShadow: 'var(--shadow-md)',
                backgroundColor: '#1E1E1E'
              }}
            />

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#FAF7F2', margin: 0 }}>
                  {displayName}
                </h1>
                {matchResult && (
                  <CompatibilityBadge
                    result={matchResult}
                    targetName={displayName}
                    size="md"
                  />
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '13px', color: '#A9A59E', marginTop: '8px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <GraduationCap size={15} style={{ color: 'var(--accent-terracotta)' }} />
                  {displayDepartment} • {displayYear}
                </span>

                {displayEmail && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Mail size={14} />
                    {displayEmail}
                  </span>
                )}

                {displayLinkedin && (
                  <a
                    href={displayLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#60A5FA',
                      textDecoration: 'none',
                      fontWeight: 600
                    }}
                  >
                    <Linkedin size={14} />
                    <span>LinkedIn Profile</span>
                    <ExternalLink size={12} />
                  </a>
                )}

                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#E0DDD7',
                      textDecoration: 'none',
                      fontWeight: 600
                    }}
                  >
                    <Code size={14} />
                    <span>GitHub</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div style={{ display: 'flex', gap: '12px' }}>
            {isSelf ? (
              <Link
                to="/profile/edit"
                className="pill-button-primary"
                style={{ padding: '10px 20px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Edit3 size={15} />
                <span>Edit Profile</span>
              </Link>
            ) : (
              <button
                onClick={() => setInviteModalOpen(true)}
                className="pill-button-primary"
                style={{ padding: '10px 22px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <UserPlus size={16} />
                <span>Invite to Team</span>
              </button>
            )}
          </div>
        </div>

        {/* About Me Box below Basic Information */}
        {displayBio ? (
          <div style={{
            marginTop: '22px',
            paddingTop: '18px',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)'
          }}>
            <div style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--accent-terracotta)',
              marginBottom: '6px'
            }}>
              About Me
            </div>
            <p style={{
              fontSize: '14px',
              color: '#E0DDD7',
              lineHeight: '1.6',
              margin: 0,
              whiteSpace: 'pre-line'
            }}>
              {displayBio}
            </p>
          </div>
        ) : null}
      </div>

      {/* ======================================================== */}
      {/* MAIN PROFILE GRID                                        */}
      {/* ======================================================== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 0.8fr',
        gap: '32px'
      }} className="profile-grid">
        
        {/* LEFT COLUMN: Skills & Projects */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* 1. SKILLS SECTION */}
          <div className="card-white" style={{ padding: '28px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Code size={18} style={{ color: 'var(--accent-terracotta)' }} />
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Skills
              </h3>
            </div>

            {skillsList.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {skillsList.map((skill: any, idx: number) => {
                  const skillName = typeof skill === 'string' ? skill : skill.name;
                  const skillLevel = typeof skill === 'object' && skill.level ? skill.level : null;
                  return (
                    <span
                      key={idx}
                      style={{
                        backgroundColor: 'var(--bg-page-subtle)',
                        borderRadius: 'var(--radius-pill)',
                        padding: '6px 14px',
                        border: '1px solid var(--border-light)',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--text-main)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <span>{skillName}</span>
                      {skillLevel && (
                        <span style={{
                          fontSize: '10px',
                          color: 'var(--accent-terracotta)',
                          fontWeight: 700,
                          textTransform: 'uppercase'
                        }}>
                          • {skillLevel}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                No technical skills listed yet.
              </p>
            )}
          </div>

          {/* 2. PROJECTS SECTION */}
          <div className="card-white" style={{ padding: '28px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <FolderGit2 size={18} style={{ color: 'var(--accent-terracotta)' }} />
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Projects
              </h3>
            </div>

            {projectsList.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {projectsList.map((proj: any, idx: number) => {
                  const title = proj.projectName || proj.title || 'Untitled Project';
                  const role = proj.role || 'Contributor';
                  const competition = proj.competitionName || (proj.link ? '' : null);
                  const isWon = Boolean(proj.won);
                  const position = proj.winningPosition;
                  const isParticipated = Boolean(proj.participated || isWon);

                  return (
                    <div
                      key={proj.id || idx}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-md)',
                        padding: '18px',
                        backgroundColor: 'var(--bg-page-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                            {title}
                          </h4>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent-terracotta)', marginTop: '3px' }}>
                            Role: {role}
                          </div>
                          {competition ? (
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              Competition: <strong>{competition}</strong>
                            </div>
                          ) : (
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                              Independent Project
                            </div>
                          )}
                        </div>

                        {/* Badges for Participated & Won */}
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {isParticipated && (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              color: 'var(--accent-sage)',
                              backgroundColor: 'var(--accent-sage-subtle)',
                              padding: '3px 9px',
                              borderRadius: 'var(--radius-pill)',
                              border: '1px solid rgba(56, 102, 65, 0.2)'
                            }}>
                              <CheckCircle2 size={12} />
                              <span>Participated</span>
                            </span>
                          )}

                          {isWon && (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#D97706',
                              backgroundColor: '#FEF3C7',
                              padding: '3px 9px',
                              borderRadius: 'var(--radius-pill)',
                              border: '1px solid rgba(217, 119, 6, 0.25)'
                            }}>
                              <Trophy size={12} />
                              <span>Won{position ? ` (Position #${position})` : ''}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {proj.description && (
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', marginTop: '10px', marginBottom: 0 }}>
                          {proj.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                No projects listed yet.
              </p>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Experience Section & Academic Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          
          {/* 3. TECHNICAL EXPERIENCE SECTION */}
          <div className="card-white" style={{ padding: '28px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Briefcase size={18} style={{ color: 'var(--accent-sage)' }} />
              <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Technical Experience
              </h3>
            </div>

            {experiencesList.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {experiencesList.map((exp: any, idx: number) => (
                  <div
                    key={exp.id || idx}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-md)',
                      padding: '14px 16px',
                      backgroundColor: 'var(--bg-page-subtle)'
                    }}
                  >
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {exp.role}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      <Building2 size={13} style={{ color: 'var(--text-muted)' }} />
                      <span>{exp.association}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                No technical experiences listed yet.
              </p>
            )}
          </div>

          {/* Academic Summary Card */}
          <div className="card-white" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <h4 style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '12px' }}>
              ACADEMIC SUMMARY
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Department:</span>{' '}
                <strong style={{ color: 'var(--text-main)' }}>{displayDepartment}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Year of Study:</span>{' '}
                <strong style={{ color: 'var(--text-main)' }}>{displayYear}</strong>
              </div>
              {displayEmail && (
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Contact:</span>{' '}
                  <span style={{ color: 'var(--text-main)' }}>{displayEmail}</span>
                </div>
              )}
              {profile.phone && (
                <div>
                  <span style={{ color: 'var(--text-secondary)' }}>Phone:</span>{' '}
                  <span style={{ color: 'var(--text-main)' }}>{profile.phone}</span>
                </div>
              )}
              {profile.education && (
                <div style={{ marginTop: '4px', paddingTop: '8px', borderTop: '1px solid var(--border-light)' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '3px' }}>Education:</span>
                  <span style={{ color: 'var(--text-main)', whiteSpace: 'pre-line', lineHeight: '1.5' }}>{profile.education}</span>
                </div>
              )}
            </div>
          </div>

          {/* 4. RESUME SECTION (Owner: upload/preview/replace/delete; Peers: read-only if uploaded) */}
          <ResumeSection
            profile={profile}
            isOwner={isSelf}
            onProfileUpdated={updated => {
              setProfile(updated);
              if (isSelf) {
                refreshProfile().catch(() => {});
              }
            }}
            saveProfileChanges={updateProfile}
          />

          {/* Optional Certifications & Achievements (only shown when populated) */}
          {profile.certifications && profile.certifications.length > 0 && (
            <div className="card-white" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '10px' }}>
                CERTIFICATIONS
              </h4>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: 'var(--text-main)' }}>
                {profile.certifications.map((cert, idx) => (
                  <li key={idx}>{cert}</li>
                ))}
              </ul>
            </div>
          )}

          {profile.achievements && profile.achievements.length > 0 && (
            <div className="card-white" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
              <h4 style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '10px' }}>
                ACHIEVEMENTS
              </h4>
              <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: 'var(--text-main)' }}>
                {profile.achievements.map((ach, idx) => (
                  <li key={idx}>{ach}</li>
                ))}
              </ul>
            </div>
          )}

        </div>

      </div>

      {/* ======================================================== */}
      {/* PROMINENT EDIT PROFILE BUTTON AT THE BOTTOM              */}
      {/* ======================================================== */}
      {isSelf && (
        <div style={{
          textAlign: 'center',
          marginTop: '48px',
          paddingTop: '28px',
          borderTop: '1px solid var(--border-light)'
        }}>
          <Link
            to="/profile/edit"
            className="pill-button-primary"
            style={{
              padding: '14px 44px',
              fontSize: '15px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            <Edit3 size={17} />
            <span>Edit Profile</span>
          </Link>
        </div>
      )}

      {/* Invite Modal for Peers */}
      <InviteStudentModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        candidate={profile}
      />

      <style>{`
        @media (max-width: 900px) {
          .profile-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
