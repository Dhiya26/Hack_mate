import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockStore } from '../services/mockStore';
import { getUserApplications } from '../services/firebase/applications';
import { respondToInvitation, getUserInvitations } from '../services/firebase/invitations';
import { Application, Invitation } from '../types';
import { Check, X, Clock, Send, Users, ArrowRight, MessageSquare, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export const ApplicationsPage: React.FC = () => {
  const { studentProfile } = useAuth();
  const [tab, setTab] = useState<'sent' | 'invitations'>('sent');
  const [acceptedNotice, setAcceptedNotice] = useState<{ teamId: string; teamName: string } | null>(null);

  const [applications, setApplications] = useState<Application[]>(
    studentProfile ? mockStore.getUserApplications(studentProfile.uid) : []
  );
  const [invitations, setInvitations] = useState<Invitation[]>(
    studentProfile ? mockStore.getInvitationsForUser(studentProfile.uid) : []
  );

  useEffect(() => {
    if (studentProfile?.uid) {
      getUserApplications(studentProfile.uid).then(apps => {
        if (apps && apps.length > 0) setApplications(apps);
      });
      getUserInvitations(studentProfile.uid).then(invs => {
        if (invs && invs.length > 0) setInvitations(invs);
      });
    }
  }, [studentProfile?.uid]);

  if (!studentProfile) return null;

  const handleRespondInvitation = async (invId: string, accept: boolean) => {
    const targetInv = invitations.find(i => i.id === invId);
    const result = await respondToInvitation(invId, accept);
    if (accept && result.success) {
      setAcceptedNotice({
        teamId: result.teamId || targetInv?.teamId || '',
        teamName: result.teamName || targetInv?.teamName || 'your squad'
      });
      try {
        confetti({ particleCount: 70, spread: 60 });
      } catch {}
    }
    const updated = await getUserInvitations(studentProfile.uid);
    setInvitations(updated);
  };

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px', maxWidth: '860px' }}>
      
      {/* Title */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--accent-terracotta)',
          fontWeight: 700
        }}>
          COLLABORATION PIPELINE
        </div>
        <h1 className="font-serif" style={{ fontSize: '32px', fontWeight: 500, color: 'var(--text-main)', marginTop: '4px' }}>
          Applications & Invitations
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Track the status of squads you've applied to and invitations from team leaders.
        </p>
      </div>

      {/* Acceptance Notification Banner */}
      {acceptedNotice && (
        <div
          className="card-dark"
          style={{
            padding: '18px 24px',
            marginBottom: '24px',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            border: '1px solid var(--accent-terracotta)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent-terracotta)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFF'
            }}>
              <Sparkles size={18} />
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFF' }}>
                Group chat is ready! 🎉
              </div>
              <div style={{ fontSize: '13px', color: '#D4CFC6', marginTop: '2px' }}>
                You've successfully joined "{acceptedNotice.teamName}". Real-time squad messaging is active.
              </div>
            </div>
          </div>
          <Link
            to={`/chats/${acceptedNotice.teamId}`}
            className="pill-button-primary"
            style={{ fontSize: '13px', padding: '8px 18px', flexShrink: 0 }}
          >
            <MessageSquare size={14} />
            <span>Open Squad Chat →</span>
          </Link>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button
          onClick={() => setTab('sent')}
          className={`filter-pill ${tab === 'sent' ? 'active' : ''}`}
          style={{ fontSize: '13px', padding: '8px 18px' }}
        >
          Sent Applications ({applications.length})
        </button>
        <button
          onClick={() => setTab('invitations')}
          className={`filter-pill ${tab === 'invitations' ? 'active' : ''}`}
          style={{ fontSize: '13px', padding: '8px 18px' }}
        >
          Received Invitations ({invitations.filter(i => i.status === 'pending').length})
        </button>
      </div>

      {/* TAB 1: Sent Applications */}
      {tab === 'sent' && (
        <div>
          {applications.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {applications.map(app => {
                const isAccepted = app.status === 'accepted';
                const isPending = app.status === 'pending';
                const isRejected = app.status === 'rejected';

                const statusBg = isAccepted ? 'var(--accent-sage-subtle)' : (isPending ? '#FEF3C7' : '#F1F1F0');
                const statusColor = isAccepted ? 'var(--accent-sage)' : (isPending ? '#B45309' : '#666');

                return (
                  <div
                    key={app.id}
                    className="card-white"
                    style={{
                      padding: '24px',
                      borderRadius: 'var(--radius-lg)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <Link
                          to={`/teams/${app.teamId}`}
                          style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}
                        >
                          {app.teamName}
                        </Link>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          Applied Role: <strong>{app.roleTitle}</strong>
                        </div>
                      </div>

                      <span style={{
                        backgroundColor: statusBg,
                        color: statusColor,
                        padding: '4px 12px',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase'
                      }}>
                        {app.status}
                      </span>
                    </div>

                    {app.message && (
                      <p style={{
                        fontSize: '13px',
                        color: 'var(--text-secondary)',
                        backgroundColor: 'var(--bg-page-subtle)',
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-sm)',
                        lineHeight: '1.5'
                      }}>
                        "{app.message}"
                      </p>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
                      <span>Submitted on {new Date(app.createdAt).toLocaleDateString()}</span>
                      <Link to={`/teams/${app.teamId}`} style={{ fontWeight: 600, color: 'var(--accent-terracotta)' }}>
                        View Team Page →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card-white" style={{ padding: '48px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                You haven't submitted any applications yet.
              </p>
              <Link to="/teams" className="pill-button-primary" style={{ marginTop: '16px', display: 'inline-flex' }}>
                Browse Teams & Apply
              </Link>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Received Invitations */}
      {tab === 'invitations' && (
        <div>
          {invitations.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {invitations.map(inv => {
                const isPending = inv.status === 'pending';

                return (
                  <div
                    key={inv.id}
                    className="card-white"
                    style={{
                      padding: '24px',
                      borderRadius: 'var(--radius-lg)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', textTransform: 'uppercase' }}>
                          INVITATION TO JOIN
                        </div>
                        <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>
                          {inv.teamName}
                        </h3>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          Offered Role: <strong>{inv.roleTitle}</strong> • Invited by <strong>{inv.inviterName}</strong>
                        </div>
                      </div>

                      <span style={{
                        backgroundColor: isPending ? '#FEF3C7' : (inv.status === 'accepted' ? 'var(--accent-sage-subtle)' : '#F1F1F0'),
                        color: isPending ? '#B45309' : (inv.status === 'accepted' ? 'var(--accent-sage)' : '#777'),
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase'
                      }}>
                        {inv.status}
                      </span>
                    </div>

                    {isPending && (
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '8px' }}>
                        <button
                          onClick={() => handleRespondInvitation(inv.id, false)}
                          className="pill-button-outline"
                          style={{ padding: '8px 18px', fontSize: '12px' }}
                        >
                          <X size={14} /> Decline
                        </button>
                        <button
                          onClick={() => handleRespondInvitation(inv.id, true)}
                          className="pill-button-primary"
                          style={{ padding: '8px 20px', fontSize: '12px' }}
                        >
                          <Check size={14} /> Accept & Join Team
                        </button>
                      </div>
                    )}

                    {inv.status === 'accepted' && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '8px' }}>
                        <Link
                          to={`/chats/${inv.teamId}`}
                          className="pill-button-dark"
                          style={{ padding: '7px 16px', fontSize: '12px', gap: '6px' }}
                        >
                          <MessageSquare size={13} />
                          <span>Open Squad Chat</span>
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card-white" style={{ padding: '48px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                No active invitations. Complete your profile and list your skills so team leaders can find you!
              </p>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
