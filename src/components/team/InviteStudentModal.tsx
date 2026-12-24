import React, { useState } from 'react';
import { X, UserPlus, AlertCircle, CheckCircle2, Plus, Users, Send } from 'lucide-react';
import { StudentProfile, Team } from '../../types';
import { sendTeamInvitation } from '../../services/firebase/rtdbInvitations';
import { useAuth } from '../../context/AuthContext';
import { mockStore } from '../../services/mockStore';

interface InviteStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: StudentProfile;
  suggestedSkill?: string;
  onSuccess?: () => void;
}

export const InviteStudentModal: React.FC<InviteStudentModalProps> = ({
  isOpen,
  onClose,
  candidate,
  suggestedSkill,
  onSuccess
}) => {
  const { studentProfile } = useAuth();
  const allTeams = mockStore.getAllTeams();

  // All teams created by or belonging to current user
  const myTeams = allTeams.filter(t => 
    t.createdBy === studentProfile?.uid ||
    (t.members && t.members.some(m => m.userId === studentProfile?.uid)) ||
    (t.memberIds && t.memberIds.includes(studentProfile?.uid || ''))
  );

  // Form states
  const [mode, setMode] = useState<'select' | 'create'>(myTeams.length > 0 ? 'select' : 'create');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(myTeams[0]?.id || '');
  const [newTeamName, setNewTeamName] = useState<string>('');
  const [newTeamCategory, setNewTeamCategory] = useState<string>('AI / Machine Learning');
  const [roleTitle, setRoleTitle] = useState<string>(
    suggestedSkill ? `${suggestedSkill} Specialist` : candidate.preferredRoles?.[0] || 'Teammate'
  );
  const [invitationMessage, setInvitationMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen || !studentProfile) return null;

  const candidateName = candidate.fullName || candidate.name || 'Candidate';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      let targetTeamId = selectedTeamId;
      let targetTeamName = '';

      if (mode === 'create') {
        if (!newTeamName.trim()) {
          throw new Error('Please enter a name for the new team.');
        }
        // Create new team on the fly
        const createdTeam: Team = {
          id: `team-${Date.now()}`,
          name: newTeamName.trim(),
          projectTitle: newTeamName.trim(),
          description: `Team formed by ${studentProfile.fullName}`,
          category: newTeamCategory,
          createdBy: studentProfile.uid,
          creatorName: studentProfile.fullName,
          collegeId: studentProfile.collegeId || 'college-1',
          collegeName: studentProfile.collegeName || 'Engineering Campus',
          teamSizeLimit: 4,
          memberCount: 1,
          visibility: 'public',
          status: 'recruiting',
          requiredSkills: candidate.skills?.slice(0, 3) || ['Collaboration'],
          openRoles: [
            {
              id: `role-${Date.now()}`,
              title: roleTitle,
              description: 'Key team contributor',
              requiredSkills: candidate.skills?.slice(0, 3) || [],
              positionsAvailable: 1,
              status: 'open'
            }
          ],
          members: [
            {
              userId: studentProfile.uid,
              fullName: studentProfile.fullName,
              avatarUrl: studentProfile.avatarUrl || '',
              role: 'Team Lead',
              membershipRole: 'leader',
              joinedAt: new Date().toISOString(),
              status: 'active'
            }
          ],
          memberIds: [studentProfile.uid],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        mockStore.teams.unshift(createdTeam);
        mockStore.ensureGroupChat(createdTeam.id, createdTeam.name);
        targetTeamId = createdTeam.id;
        targetTeamName = createdTeam.name;
      } else {
        const found = allTeams.find(t => t.id === selectedTeamId);
        if (!found) {
          throw new Error('Please select an active team.');
        }
        targetTeamName = found.name;
      }

      // Send via Firebase Realtime Database
      await sendTeamInvitation({
        senderId: studentProfile.uid,
        senderName: studentProfile.fullName || 'Innovator',
        receiverId: candidate.uid,
        receiverName: candidateName,
        teamId: targetTeamId,
        teamName: targetTeamName,
        message: invitationMessage.trim()
      });

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
        setSuccess(false);
      }, 1500);

    } catch (err: any) {
      setError(err?.message || 'Failed to send team invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(18, 18, 18, 0.7)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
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
          maxWidth: '500px',
          padding: '30px',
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
            color: 'var(--text-secondary)',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <X size={18} />
        </button>

        {success ? (
          <div style={{ textAlign: 'center', padding: '30px 10px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#ECFDF5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <CheckCircle2 size={32} />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 8px' }}>
              Invitation Sent!
            </h3>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0 }}>
              {candidateName} has received your team invitation in real time.
            </p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--accent-terracotta)',
                fontWeight: 700,
                marginBottom: '4px'
              }}>
                <UserPlus size={14} />
                <span>Invite to Team</span>
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px' }}>
                Invite {candidateName}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                {candidate.department} • {candidate.academicYear || candidate.year || 'Student'}
              </p>
            </div>

            {error && (
              <div style={{
                backgroundColor: '#FEF2F2',
                border: '1px solid #FCA5A5',
                color: '#B91C1C',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Mode Switcher: Select Team vs Create New Team */}
            <div style={{
              display: 'flex',
              backgroundColor: 'var(--bg-page)',
              padding: '4px',
              borderRadius: 'var(--radius-pill)',
              marginBottom: '18px',
              gap: '4px'
            }}>
              <button
                type="button"
                onClick={() => { setMode('select'); setError(null); }}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: mode === 'select' ? '#FFFFFF' : 'transparent',
                  color: mode === 'select' ? 'var(--text-main)' : 'var(--text-secondary)',
                  boxShadow: mode === 'select' ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                Select Existing Team
              </button>
              <button
                type="button"
                onClick={() => { setMode('create'); setError(null); }}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: mode === 'create' ? '#FFFFFF' : 'transparent',
                  color: mode === 'create' ? 'var(--text-main)' : 'var(--text-secondary)',
                  boxShadow: mode === 'create' ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                + Create New Team
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {mode === 'select' ? (
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                    Choose Your Team *
                  </label>
                  {myTeams.length > 0 ? (
                    <select
                      value={selectedTeamId}
                      onChange={e => setSelectedTeamId(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-light)',
                        fontSize: '13px',
                        backgroundColor: '#FFFFFF',
                        color: 'var(--text-main)'
                      }}
                    >
                      {myTeams.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.memberCount || 1}/{t.teamSizeLimit || 4} members)
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div style={{
                      padding: '12px 14px',
                      backgroundColor: 'var(--bg-page-subtle)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '12.5px',
                      color: 'var(--text-secondary)'
                    }}>
                      You don't have any teams yet. Switch to <strong>+ Create New Team</strong> above to start one instantly!
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                      New Team Name *
                    </label>
                    <input
                      type="text"
                      value={newTeamName}
                      onChange={e => setNewTeamName(e.target.value)}
                      required
                      placeholder="e.g. Innovation Team, Prism Core, NeuroRobotics"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-light)',
                        fontSize: '13px',
                        color: 'var(--text-main)',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                      Domain Track
                    </label>
                    <select
                      value={newTeamCategory}
                      onChange={e => setNewTeamCategory(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-light)',
                        fontSize: '13px',
                        backgroundColor: '#FFFFFF',
                        color: 'var(--text-main)'
                      }}
                    >
                      <option value="AI / Machine Learning">AI / Machine Learning</option>
                      <option value="VLSI / Chip Design">VLSI / Chip Design</option>
                      <option value="Web Development">Web Development</option>
                      <option value="App Development">App Development</option>
                      <option value="Robotics">Robotics</option>
                      <option value="IoT & Hardware">IoT & Hardware</option>
                      <option value="Cybersecurity">Cybersecurity</option>
                    </select>
                  </div>
                </>
              )}

              {/* Offered Role */}
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                  Offered Role
                </label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={e => setRoleTitle(e.target.value)}
                  placeholder="e.g. FPGA Developer, ML Lead, Full-Stack Teammate"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px',
                    color: 'var(--text-main)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Optional Invitation Message */}
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px' }}>
                  Personal Message <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(Optional)</span>
                </label>
                <textarea
                  value={invitationMessage}
                  onChange={e => setInvitationMessage(e.target.value)}
                  rows={3}
                  placeholder={`Hi ${candidateName.split(' ')[0]}, saw your profile and would love to collaborate on our project!`}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px',
                    color: 'var(--text-main)',
                    fontFamily: 'inherit',
                    resize: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={onClose}
                  className="pill-button-outline"
                  style={{ padding: '8px 18px', fontSize: '13px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || (mode === 'select' && myTeams.length === 0)}
                  className="pill-button-primary"
                  style={{
                    padding: '8px 22px',
                    fontSize: '13px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    opacity: (submitting || (mode === 'select' && myTeams.length === 0)) ? 0.6 : 1,
                    cursor: (submitting || (mode === 'select' && myTeams.length === 0)) ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Send size={14} />
                  <span>{submitting ? 'Sending...' : 'Send Invitation'}</span>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
