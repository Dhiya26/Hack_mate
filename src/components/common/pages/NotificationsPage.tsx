import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { respondToTeamInvitation } from '../services/firebase/rtdbInvitations';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Clock, 
  UserPlus, 
  CheckCircle2, 
  XCircle, 
  MessageSquare,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { studentProfile } = useAuth();
  const navigate = useNavigate();

  const [processingInvId, setProcessingInvId] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<{ message: string; teamId?: string } | null>(null);

  const handleNotificationClick = (notif: any) => {
    markAsRead(notif.id);
    if (notif.type === 'new_application' && notif.relatedEntityId) {
      navigate(`/teams/${notif.relatedEntityId}/manage`);
    } else if (notif.relatedEntityType === 'team') {
      navigate(`/teams/${notif.relatedEntityId}`);
    } else if (notif.type === 'invitation_accepted' && notif.teamId) {
      navigate(`/chats/${notif.teamId}`);
    }
  };

  const handleInvitationResponse = async (
    e: React.MouseEvent,
    notif: any,
    accept: boolean
  ) => {
    e.stopPropagation();
    if (!studentProfile) return;

    const invId = notif.invitationId || notif.id;
    setProcessingInvId(invId);

    try {
      const res = await respondToTeamInvitation({
        invitationId: invId,
        accept,
        responder: {
          uid: studentProfile.uid,
          fullName: studentProfile.fullName || 'Innovator',
          avatarUrl: studentProfile.avatarUrl || ''
        }
      });

      if (res.success) {
        markAsRead(notif.id);
        if (accept) {
          setActionSuccess({
            message: `🎉 You have joined ${res.teamName || 'the team'}! Your squad group chat is active.`,
            teamId: res.teamId
          });
        } else {
          setActionSuccess({
            message: `You declined the invitation to join ${res.teamName || 'the team'}.`
          });
        }
      } else {
        alert(res.error || 'Failed to respond to invitation.');
      }
    } catch (err: any) {
      alert(err?.message || 'Error processing invitation.');
    } finally {
      setProcessingInvId(null);
    }
  };

  return (
    <div className="container-custom" style={{ paddingTop: '32px', paddingBottom: '80px', maxWidth: '780px' }}>
      
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom: '28px'
      }}>
        <div>
          <div style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-terracotta)',
            fontWeight: 700
          }}>
            COMMUNICATION DISPATCH
          </div>
          <h1 className="font-serif" style={{ fontSize: '32px', fontWeight: 500, color: 'var(--text-main)', marginTop: '4px' }}>
            Notifications
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Real-time updates regarding your team invitations, applications, and squad messages.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={() => markAllAsRead()}
            className="pill-button-outline"
            style={{ fontSize: '12px', padding: '6px 14px' }}
          >
            <CheckCheck size={14} />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Action Success Toast / Banner */}
      {actionSuccess && (
        <div style={{
          backgroundColor: '#ECFDF5',
          border: '1px solid #10B981',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle2 size={20} style={{ color: '#059669', flexShrink: 0 }} />
            <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#065F46' }}>
              {actionSuccess.message}
            </span>
          </div>
          {actionSuccess.teamId && (
            <button
              onClick={() => navigate(`/chats/${actionSuccess.teamId}`)}
              className="pill-button-primary"
              style={{
                fontSize: '12px',
                padding: '6px 16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <MessageSquare size={14} />
              <span>Open Squad Chat</span>
              <ArrowRight size={12} />
            </button>
          )}
        </div>
      )}

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {notifications.map(notif => {
            const isInvitation = notif.type === 'team_invitation';
            const isPending = isInvitation && (!notif.status || notif.status === 'pending');
            const isAccepted = notif.status === 'accepted';
            const isRejected = notif.status === 'rejected' || notif.status === 'declined';
            const invId = notif.invitationId || notif.id;
            const isProcessing = processingInvId === invId;

            return (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif)}
                className="card-white"
                style={{
                  padding: '20px 22px',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  cursor: 'pointer',
                  backgroundColor: notif.isRead ? '#FFFFFF' : 'var(--bg-page-subtle)',
                  borderLeft: notif.isRead ? '1px solid var(--border-light)' : '3px solid var(--accent-terracotta)',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'transform 0.1s ease, box-shadow 0.1s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: isInvitation
                        ? 'var(--accent-terracotta-subtle)'
                        : (notif.isRead ? 'var(--bg-page)' : 'var(--accent-terracotta-subtle)'),
                      color: isInvitation ? 'var(--accent-terracotta)' : (notif.isRead ? 'var(--text-muted)' : 'var(--accent-terracotta)'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {isInvitation ? <UserPlus size={19} /> : <Bell size={18} />}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                          {notif.title}
                        </h4>
                        {isAccepted && (
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#065F46',
                            backgroundColor: '#ECFDF5',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-pill)'
                          }}>
                            ✓ Joined Team
                          </span>
                        )}
                        {isRejected && (
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#991B1B',
                            backgroundColor: '#FEF2F2',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-pill)'
                          }}>
                            Declined
                          </span>
                        )}
                      </div>

                      <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.45', margin: '4px 0 0 0' }}>
                        {notif.message}
                      </p>

                      {/* Display optional invitation personal message */}
                      {isInvitation && notif.invitationMessage && (
                        <div style={{
                          marginTop: '8px',
                          padding: '10px 14px',
                          backgroundColor: '#FFFFFF',
                          border: '1px solid var(--border-light)',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '13px',
                          color: 'var(--text-main)',
                          fontStyle: 'italic',
                          borderLeft: '3px solid var(--accent-terracotta)'
                        }}>
                          "{notif.invitationMessage}"
                        </div>
                      )}

                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '6px' }}>
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(notif.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {!notif.isRead && (
                    <div style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-terracotta)',
                      flexShrink: 0,
                      marginTop: '6px'
                    }} />
                  )}
                </div>

                {/* Accept / Reject Buttons for Pending Team Invitations */}
                {isPending && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border-light)'
                  }}>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={(e) => handleInvitationResponse(e, notif, false)}
                      className="pill-button-outline"
                      style={{
                        padding: '7px 18px',
                        fontSize: '12.5px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: 'var(--text-secondary)'
                      }}
                    >
                      <XCircle size={14} />
                      <span>{isProcessing ? 'Processing...' : 'Reject'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={(e) => handleInvitationResponse(e, notif, true)}
                      className="pill-button-primary"
                      style={{
                        padding: '7px 22px',
                        fontSize: '12.5px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        backgroundColor: '#10B981',
                        borderColor: '#059669'
                      }}
                    >
                      <Check size={14} />
                      <span>{isProcessing ? 'Accepting...' : 'Accept & Join Team'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card-white" style={{ padding: '48px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            No notifications yet.
          </p>
        </div>
      )}

    </div>
  );
};
