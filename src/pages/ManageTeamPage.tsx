import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockStore } from '../services/mockStore';
import { getTeam } from '../services/firebase/teams';
import { acceptApplication, rejectApplication, getTeamApplications } from '../services/firebase/applications';
import { Team, Application } from '../types';
import { Check, X, Users, ArrowLeft, AlertCircle, Sparkles, Clock, Send, MessageSquare } from 'lucide-react';
import confetti from 'canvas-confetti';

export const ManageTeamPage: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const { currentUser, studentProfile } = useAuth();
  const navigate = useNavigate();

  const [team, setTeam] = useState<Team | null>(() => mockStore.getTeam(teamId || '') || null);
  const [applications, setApplications] = useState<Application[]>(
    team ? mockStore.getApplicationsForTeam(team.id) : []
  );
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (teamId) {
      getTeam(teamId).then(t => {
        if (t) {
          setTeam(t);
          getTeamApplications(t.id).then(apps => {
            setApplications(apps || []);
          });
        }
      });
    }
  }, [teamId]);

  if (!team) {
    return (
      <div className="container-custom" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Team Not Found</h2>
        <Link to="/teams" className="pill-button-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>
          Back to Teams
        </Link>
      </div>
    );
  }

  // Robust check for leader permissions
  const currentUid = studentProfile?.uid || currentUser?.uid;
  const currentEmail = studentProfile?.email || currentUser?.email;
  const currentName = studentProfile?.fullName || currentUser?.displayName;

  const isLeader = Boolean(
    (currentUid && team.createdBy && currentUid === team.createdBy) ||
    (currentEmail && team.createdBy && currentEmail === team.createdBy) ||
    (currentName && team.creatorName && currentName.toLowerCase() === team.creatorName.toLowerCase()) ||
    (team.members || []).some(m => (m.userId === currentUid || (currentName && m.fullName && m.fullName.toLowerCase() === currentName.toLowerCase())) && m.membershipRole === 'leader')
  );

  if (!isLeader) {
    return (
      <div className="container-custom" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Access Restricted</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          Only the team leader can manage applications and roster capacity.
        </p>
        <Link to={`/teams/${team.id}`} className="pill-button-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>
          View Team Page
        </Link>
      </div>
    );
  }

  const spotsLeft = Math.max(0, (team.teamSizeLimit || 4) - (team.memberCount || 1));

  const handleAccept = async (appId: string) => {
    setProcessingId(appId);
    setActionError(null);

    try {
      await acceptApplication(team.id, appId);
      try {
        confetti({ particleCount: 70, spread: 60 });
      } catch {}

      // Refresh applications list & team data
      const refreshed = await getTeamApplications(team.id);
      setApplications(refreshed);
      const updatedTeam = await getTeam(team.id);
      if (updatedTeam) setTeam(updatedTeam);
    } catch (err: any) {
      setActionError(err?.message || 'Could not accept application.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (appId: string) => {
    setProcessingId(appId);
    setActionError(null);

    try {
      await rejectApplication(team.id, appId);
      const refreshed = await getTeamApplications(team.id);
      setApplications(refreshed);
    } catch (err: any) {
      setActionError(err?.message || 'Could not reject application.');
    } finally {
      setProcessingId(null);
    }
  };

  const pendingApps = applications.filter(a => a.status === 'pending');
  const pastApps = applications.filter(a => a.status !== 'pending');

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px', maxWidth: '900px' }}>
      
      {/* Back button */}
      <Link
        to={`/teams/${team.id}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '13px',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          marginBottom: '20px'
        }}
      >
        <ArrowLeft size={16} /> Back to Team Details
      </Link>

      {/* Header Banner */}
      <div
        className="card-dark"
        style={{
          padding: '36px',
          borderRadius: 'var(--radius-xl)',
          marginBottom: '32px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px'
        }}
      >
        <div>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-terracotta)', fontWeight: 700 }}>
            TEAM LEADER PORTAL
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#FAF7F2', marginTop: '2px' }}>
            Manage {team.name}
          </h1>
          <p style={{ fontSize: '14px', color: '#A9A59E', marginTop: '4px' }}>
            {team.projectTitle}
          </p>
        </div>

        {/* Capacity Indicator & Chat Link */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <Link
            to={`/chats/${team.id}`}
            className="pill-button-primary"
            style={{ padding: '10px 18px', fontSize: '13px', gap: '6px' }}
          >
            <MessageSquare size={14} />
            <span>Open Squad Chat</span>
          </Link>

          <div style={{
            backgroundColor: '#1E1E1E',
            borderRadius: 'var(--radius-lg)',
            padding: '12px 20px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#A9A59E', fontWeight: 600 }}>
              Roster Capacity
            </div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#FFF' }}>
              {team.memberCount} / {team.teamSizeLimit}
            </div>
            <div style={{ fontSize: '11px', color: spotsLeft > 0 ? 'var(--accent-sage)' : 'var(--accent-terracotta)', fontWeight: 600 }}>
              {spotsLeft > 0 ? `${spotsLeft} spots available` : 'Full capacity'}
            </div>
          </div>
        </div>
      </div>

      {actionError && (
        <div style={{
          backgroundColor: '#FEF2F2',
          border: '1px solid #FCA5A5',
          color: '#B91C1C',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '24px'
        }}>
          <AlertCircle size={16} />
          <span>{actionError}</span>
        </div>
      )}

      {/* Pending Applications Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
          Pending Applications ({pendingApps.length})
        </h2>

        {pendingApps.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {pendingApps.map(app => (
              <div
                key={app.id}
                className="card-white"
                style={{
                  padding: '24px',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <img
                      src={app.applicantAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120'}
                      alt={app.applicantName}
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        objectFit: 'cover'
                      }}
                    />
                    <div>
                      <Link
                        to={`/discover/${app.applicantId}`}
                        style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}
                      >
                        {app.applicantName}
                      </Link>
                      <div style={{ fontSize: '13px', color: 'var(--accent-terracotta)', fontWeight: 600 }}>
                        Applying for: {app.roleTitle}
                      </div>
                    </div>
                  </div>

                  {app.matchScore && (
                    <div style={{
                      backgroundColor: 'var(--accent-sage-subtle)',
                      color: 'var(--accent-sage)',
                      fontWeight: 800,
                      fontSize: '13px',
                      padding: '4px 12px',
                      borderRadius: 'var(--radius-pill)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}>
                      <Sparkles size={14} />
                      <span>{app.matchScore}% Compatibility</span>
                    </div>
                  )}
                </div>

                {/* Message */}
                {app.message && (
                  <div style={{
                    backgroundColor: 'var(--bg-page-subtle)',
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5',
                    border: '1px solid var(--border-light)'
                  }}>
                    "{app.message}"
                  </div>
                )}

                {/* Action Controls */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-light)'
                }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Applied {new Date(app.createdAt).toLocaleDateString()}
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      disabled={processingId === app.id}
                      onClick={() => handleReject(app.id)}
                      className="pill-button-outline"
                      style={{ padding: '8px 18px', fontSize: '12px', color: '#DC2626' }}
                    >
                      <X size={14} /> Decline
                    </button>
                    <button
                      disabled={processingId === app.id || spotsLeft === 0}
                      onClick={() => handleAccept(app.id)}
                      className="pill-button-primary"
                      style={{ padding: '8px 20px', fontSize: '12px' }}
                    >
                      <Check size={14} />
                      <span>{spotsLeft === 0 ? 'Team Full' : 'Accept Applicant'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="card-white"
            style={{ padding: '36px', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}
          >
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
              No pending applications at the moment. Share your team link or invite students directly from the Directory!
            </p>
          </div>
        )}
      </section>

      {/* Past Applications History */}
      {pastApps.length > 0 && (
        <section>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Processed Applications ({pastApps.length})
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {pastApps.map(app => (
              <div
                key={app.id}
                className="card-white"
                style={{
                  padding: '14px 20px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                    {app.applicantName}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {app.roleTitle}
                  </div>
                </div>

                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '3px 10px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: app.status === 'accepted' ? 'var(--accent-sage-subtle)' : '#F1F1F0',
                  color: app.status === 'accepted' ? 'var(--accent-sage)' : '#777'
                }}>
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
};
