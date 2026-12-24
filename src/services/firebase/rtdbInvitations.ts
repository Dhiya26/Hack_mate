import { 
  ref, 
  set, 
  get, 
  update, 
  push, 
  onValue, 
  off, 
  runTransaction,
  query,
  orderByChild,
  equalTo
} from 'firebase/database';
import { rtdb, auth, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { Team, TeamMember } from '../../types';

export interface RTDBInvitation {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  teamId: string;
  teamName: string;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: number;
  respondedAt?: number;
}

export interface RTDBNotification {
  id: string;
  type: 'team_invitation' | 'invitation_accepted' | 'invitation_rejected';
  title: string;
  message: string;
  invitationId?: string;
  senderId?: string;
  senderName?: string;
  receiverId?: string;
  teamId?: string;
  teamName?: string;
  invitationMessage?: string;
  read: boolean;
  status?: 'pending' | 'accepted' | 'rejected';
  timestamp: number;
}

// Local storage keys for resilient cross-tab synchronization
const RTDB_LOCAL_INVITATIONS_KEY = 'hackmate_rtdb_invitations_v1';
const RTDB_LOCAL_NOTIFICATIONS_KEY = 'hackmate_rtdb_notifications_v1';
const RTDB_LOCAL_CHATS_KEY = 'hackmate_rtdb_chats_v1';
const RTDB_SYNC_EVENT = 'hackmate_rtdb_sync_event';

function emitSyncEvent(type: string, data: any) {
  try {
    const payload = JSON.stringify({ type, data, time: Date.now() });
    localStorage.setItem(RTDB_SYNC_EVENT, payload);
  } catch (e) {
    // Ignore storage quota
  }
}

export function getLocalStoreInvitations(): Record<string, RTDBInvitation> {
  try {
    const raw = localStorage.getItem(RTDB_LOCAL_INVITATIONS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveLocalStoreInvitations(invs: Record<string, RTDBInvitation>) {
  try {
    localStorage.setItem(RTDB_LOCAL_INVITATIONS_KEY, JSON.stringify(invs));
  } catch {}
}

export function getLocalStoreNotifications(userId: string): Record<string, RTDBNotification> {
  try {
    const raw = localStorage.getItem(`${RTDB_LOCAL_NOTIFICATIONS_KEY}_${userId}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveLocalStoreNotifications(userId: string, notifs: Record<string, RTDBNotification>) {
  try {
    localStorage.setItem(`${RTDB_LOCAL_NOTIFICATIONS_KEY}_${userId}`, JSON.stringify(notifs));
  } catch {}
}

/**
 * Sends a team invitation and creates real-time notifications in Firebase Realtime Database.
 * Prevents duplicate pending invitations for the same user and team.
 */
export async function sendTeamInvitation(params: {
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  teamId: string;
  teamName: string;
  message?: string;
}): Promise<RTDBInvitation> {
  const { senderId, senderName, receiverId, receiverName, teamId, teamName, message } = params;

  // 1. Check for duplicate pending invitation
  let isDuplicate = false;

  if (rtdb && isFirebaseConfigured()) {
    try {
      const invsRef = ref(rtdb, 'invitations');
      const snap = await get(invsRef);
      if (snap.exists()) {
        const val = snap.val();
        Object.values(val).forEach((inv: any) => {
          if (
            (inv.receiverId === receiverId || inv.inviteeId === receiverId) &&
            inv.teamId === teamId &&
            inv.status === 'pending'
          ) {
            isDuplicate = true;
          }
        });
      }
    } catch (err) {
      console.warn('RTDB read notice on duplicate check:', err);
    }
  }

  // Also check local store fallback
  if (!isDuplicate) {
    const localInvs = getLocalStoreInvitations();
    Object.values(localInvs).forEach(inv => {
      if (
        (inv.receiverId === receiverId || (inv as any).inviteeId === receiverId) &&
        inv.teamId === teamId &&
        inv.status === 'pending'
      ) {
        isDuplicate = true;
      }
    });
  }

  if (isDuplicate) {
    throw new Error(`A pending invitation to "${teamName}" has already been sent to this user.`);
  }

  // 2. Generate unique invitation ID
  const timestamp = Date.now();
  let invitationId = `inv_${timestamp}_${Math.random().toString(36).substring(2, 7)}`;
  if (rtdb && isFirebaseConfigured()) {
    try {
      const newRef = push(ref(rtdb, 'invitations'));
      if (newRef.key) invitationId = newRef.key;
    } catch {}
  }

  const invitation: RTDBInvitation = {
    id: invitationId,
    senderId,
    senderName,
    receiverId,
    receiverName,
    teamId,
    teamName,
    message: message || '',
    status: 'pending',
    createdAt: timestamp
  };

  const notificationId = `notif_${timestamp}_${Math.random().toString(36).substring(2, 7)}`;
  const notification: RTDBNotification = {
    id: notificationId,
    type: 'team_invitation',
    title: 'Team Invitation',
    message: `${senderName} invited you to join ${teamName}.`,
    invitationId,
    senderId,
    senderName,
    receiverId,
    teamId,
    teamName,
    invitationMessage: message || '',
    read: false,
    status: 'pending',
    timestamp
  };

  // 3. Write to Firebase Realtime Database
  if (rtdb && isFirebaseConfigured()) {
    try {
      // Store in /invitations/${invitationId}
      await set(ref(rtdb, `invitations/${invitationId}`), invitation);

      // Store in /notifications/${receiverId}/${notificationId}
      await set(ref(rtdb, `notifications/${receiverId}/${notificationId}`), notification);
      console.log('✅ Invitation stored in Firebase Realtime Database:', invitationId);
    } catch (rtdbErr: any) {
      console.warn('Realtime Database write failed (fallback engaged):', rtdbErr?.message);
    }
  }

  // 4. Update local synced store & mockStore for resilience
  const localInvs = getLocalStoreInvitations();
  localInvs[invitationId] = invitation;
  saveLocalStoreInvitations(localInvs);

  const localNotifs = getLocalStoreNotifications(receiverId);
  localNotifs[notificationId] = notification;
  saveLocalStoreNotifications(receiverId, localNotifs);

  // Sync with mockStore invitations
  try {
    mockStore.invitations.unshift({
      id: invitationId,
      teamId,
      teamName,
      roleTitle: 'Teammate',
      inviterId: senderId,
      inviterName: senderName,
      inviteeId: receiverId,
      inviteeName: receiverName,
      status: 'pending',
      createdAt: new Date(timestamp).toISOString(),
      updatedAt: new Date(timestamp).toISOString()
    });
  } catch {}

  emitSyncEvent('INVITATION_SENT', { invitation, notification });
  return invitation;
}

/**
 * Responds to a team invitation (Accept or Reject) in Firebase Realtime Database.
 * Atomically updates team membership and integrates the group chat.
 */
export async function respondToTeamInvitation(params: {
  invitationId: string;
  accept: boolean;
  responder: {
    uid: string;
    fullName: string;
    avatarUrl?: string;
  };
}): Promise<{ success: boolean; teamId?: string; teamName?: string; error?: string }> {
  const { invitationId, accept, responder } = params;
  const timestamp = Date.now();

  let targetInv: RTDBInvitation | null = null;

  // Retrieve invitation from RTDB or local
  if (rtdb && isFirebaseConfigured()) {
    try {
      const snap = await get(ref(rtdb, `invitations/${invitationId}`));
      if (snap.exists()) {
        targetInv = snap.val() as RTDBInvitation;
      }
    } catch (e) {
      console.warn('RTDB read invitation note:', e);
    }
  }

  if (!targetInv) {
    const localInvs = getLocalStoreInvitations();
    targetInv = localInvs[invitationId] || null;
  }

  // Fallback to mockStore
  if (!targetInv) {
    const mockInv = mockStore.invitations.find(i => i.id === invitationId);
    if (mockInv) {
      targetInv = {
        id: mockInv.id,
        senderId: mockInv.inviterId,
        senderName: mockInv.inviterName,
        receiverId: mockInv.inviteeId,
        receiverName: mockInv.inviteeName,
        teamId: mockInv.teamId,
        teamName: mockInv.teamName,
        status: mockInv.status as any,
        createdAt: new Date(mockInv.createdAt).getTime()
      };
    }
  }

  if (!targetInv) {
    return { success: false, error: 'Invitation not found.' };
  }

  if (targetInv.status !== 'pending') {
    return { success: false, error: `Invitation is already ${targetInv.status}.` };
  }

  const teamId = targetInv.teamId;
  const teamName = targetInv.teamName || 'Innovation Team';
  const newStatus = accept ? 'accepted' : 'rejected';

  // 1. If REJECTED
  if (!accept) {
    if (rtdb && isFirebaseConfigured()) {
      try {
        await update(ref(rtdb, `invitations/${invitationId}`), {
          status: 'rejected',
          respondedAt: timestamp
        });

        // Notify sender about rejection
        const rejNotifId = `notif_${timestamp}_${Math.random().toString(36).substring(2, 7)}`;
        await set(ref(rtdb, `notifications/${targetInv.senderId}/${rejNotifId}`), {
          id: rejNotifId,
          type: 'invitation_rejected',
          title: 'Invitation Declined',
          message: `${responder.fullName} declined the invitation to join "${teamName}".`,
          invitationId,
          senderId: responder.uid,
          senderName: responder.fullName,
          receiverId: targetInv.senderId,
          teamId,
          teamName,
          read: false,
          timestamp
        });
      } catch (err) {
        console.warn('RTDB reject update note:', err);
      }
    }

    // Local fallback update
    const localInvs = getLocalStoreInvitations();
    if (localInvs[invitationId]) {
      localInvs[invitationId].status = 'rejected';
      localInvs[invitationId].respondedAt = timestamp;
      saveLocalStoreInvitations(localInvs);
    }

    const senderNotifs = getLocalStoreNotifications(targetInv.senderId);
    const rejNotifId = `notif_${timestamp}_rej`;
    senderNotifs[rejNotifId] = {
      id: rejNotifId,
      type: 'invitation_rejected',
      title: 'Invitation Declined',
      message: `${responder.fullName} declined the invitation to join "${teamName}".`,
      invitationId,
      senderId: responder.uid,
      senderName: responder.fullName,
      receiverId: targetInv.senderId,
      teamId,
      teamName,
      read: false,
      timestamp
    };
    saveLocalStoreNotifications(targetInv.senderId, senderNotifs);

    // Update receiver's existing notification status
    const recNotifs = getLocalStoreNotifications(responder.uid);
    Object.values(recNotifs).forEach(n => {
      if (n.invitationId === invitationId) {
        n.status = 'rejected';
        n.read = true;
      }
    });
    saveLocalStoreNotifications(responder.uid, recNotifs);

    mockStore.respondToInvitation(invitationId, false);
    emitSyncEvent('INVITATION_RESPONDED', { invitationId, status: 'rejected', teamId });
    return { success: true, teamId, teamName };
  }

  // 2. If ACCEPTED -> Atomic Team Membership + Group Chat Integration
  const chatId = `chat_${teamId}`;

  if (rtdb && isFirebaseConfigured()) {
    try {
      // Step A: Update Invitation Status
      await update(ref(rtdb, `invitations/${invitationId}`), {
        status: 'accepted',
        respondedAt: timestamp
      });

      // Step B: Atomic update to Team in RTDB
      const teamRef = ref(rtdb, `teams/${teamId}`);
      await runTransaction(teamRef, (currentTeam) => {
        if (!currentTeam) {
          return {
            id: teamId,
            name: teamName,
            members: {
              [targetInv!.senderId]: true,
              [responder.uid]: true
            },
            memberCount: 2,
            chatId: chatId,
            updatedAt: timestamp
          };
        }
        const members = currentTeam.members || {};
        const wasAlreadyMember = Boolean(members[responder.uid]);
        members[responder.uid] = true;
        const count = Object.keys(members).length;

        return {
          ...currentTeam,
          name: currentTeam.name || teamName,
          members,
          memberCount: wasAlreadyMember ? (currentTeam.memberCount || count) : count,
          chatId: currentTeam.chatId || chatId,
          updatedAt: timestamp
        };
      });

      // Step C: Automatic Group Chat Integration
      // Ensure single group chat for the team and add new member
      const chatRef = ref(rtdb, `chats/${chatId}`);
      await runTransaction(chatRef, (currentChat) => {
        if (!currentChat) {
          return {
            id: chatId,
            teamId: teamId,
            teamName: teamName,
            members: {
              [targetInv!.senderId]: true,
              [responder.uid]: true
            },
            createdAt: timestamp,
            updatedAt: timestamp,
            lastMessage: `${responder.fullName} has joined the team.`,
            lastMessageTimestamp: timestamp
          };
        }
        const members = currentChat.members || {};
        members[responder.uid] = true;
        return {
          ...currentChat,
          teamId: teamId,
          teamName: currentChat.teamName || teamName,
          members,
          updatedAt: timestamp,
          lastMessage: `${responder.fullName} has joined the team.`,
          lastMessageTimestamp: timestamp
        };
      });

      // Step D: Append System Message to Group Chat
      const msgRef = push(ref(rtdb, `chats/${chatId}/messages`));
      const msgId = msgRef.key || `msg_sys_${timestamp}`;
      await set(ref(rtdb, `chats/${chatId}/messages/${msgId}`), {
        id: msgId,
        chatId: chatId,
        teamId: teamId,
        senderId: 'system',
        senderName: 'HackMate System',
        text: `${responder.fullName} has joined the team.`,
        timestamp: timestamp,
        type: 'system'
      });

      // Step E: Notify Sender about Acceptance
      const accNotifId = `notif_${timestamp}_${Math.random().toString(36).substring(2, 7)}`;
      await set(ref(rtdb, `notifications/${targetInv.senderId}/${accNotifId}`), {
        id: accNotifId,
        type: 'invitation_accepted',
        title: 'Invitation Accepted! 🤝',
        message: `${responder.fullName} accepted your invitation to join "${teamName}". Group chat is now ready!`,
        invitationId,
        senderId: responder.uid,
        senderName: responder.fullName,
        receiverId: targetInv.senderId,
        teamId,
        teamName,
        read: false,
        timestamp
      });

      // Step F: Update Receiver's Notification status in RTDB
      try {
        const recNotifsRef = ref(rtdb, `notifications/${responder.uid}`);
        const recSnap = await get(recNotifsRef);
        if (recSnap.exists()) {
          const notifs = recSnap.val();
          for (const [key, val] of Object.entries(notifs) as any) {
            if (val.invitationId === invitationId) {
              await update(ref(rtdb, `notifications/${responder.uid}/${key}`), {
                status: 'accepted',
                read: true
              });
            }
          }
        }
      } catch {}

      console.log('✅ Realtime Database team membership & group chat synced:', teamId, chatId);
    } catch (rtdbErr: any) {
      console.warn('RTDB accept transaction note:', rtdbErr?.message);
    }
  }

  // Synchronize local store
  const localInvs = getLocalStoreInvitations();
  if (localInvs[invitationId]) {
    localInvs[invitationId].status = 'accepted';
    localInvs[invitationId].respondedAt = timestamp;
    saveLocalStoreInvitations(localInvs);
  }

  // Update receiver's notifications
  const recNotifs = getLocalStoreNotifications(responder.uid);
  Object.values(recNotifs).forEach(n => {
    if (n.invitationId === invitationId) {
      n.status = 'accepted';
      n.read = true;
    }
  });
  saveLocalStoreNotifications(responder.uid, recNotifs);

  // Send acceptance notification to sender
  const senderNotifs = getLocalStoreNotifications(targetInv.senderId);
  const accNotifId = `notif_${timestamp}_acc`;
  senderNotifs[accNotifId] = {
    id: accNotifId,
    type: 'invitation_accepted',
    title: 'Invitation Accepted! 🤝',
    message: `${responder.fullName} accepted your invitation to join "${teamName}". Group chat is now ready!`,
    invitationId,
    senderId: responder.uid,
    senderName: responder.fullName,
    receiverId: targetInv.senderId,
    teamId,
    teamName,
    read: false,
    timestamp
  };
  saveLocalStoreNotifications(targetInv.senderId, senderNotifs);

  // Update mockStore team & member count atomically
  try {
    const existingTeam = mockStore.getTeam(teamId);
    if (existingTeam) {
      const newMember: TeamMember = {
        userId: responder.uid,
        fullName: responder.fullName,
        avatarUrl: responder.avatarUrl || '',
        role: 'Team Member',
        membershipRole: 'member',
        joinedAt: new Date(timestamp).toISOString(),
        status: 'active'
      };
      if (!existingTeam.members) existingTeam.members = [];
      const isAlready = existingTeam.members.some(m => m.userId === responder.uid);
      if (!isAlready) {
        existingTeam.members.push(newMember);
        existingTeam.memberCount = (existingTeam.memberCount || 1) + 1;
      }
      if (!existingTeam.memberIds) existingTeam.memberIds = [];
      if (!existingTeam.memberIds.includes(responder.uid)) {
        existingTeam.memberIds.push(responder.uid);
      }
    }

    // Add join message to mockStore chats
    const chatGroup = mockStore.ensureGroupChat(teamId, teamName);
    if (chatGroup) {
      if (!chatGroup.memberIds.includes(responder.uid)) {
        chatGroup.memberIds.push(responder.uid);
      }
      mockStore.sendMessage(teamId, {
        uid: 'system',
        fullName: 'HackMate'
      }, `${responder.fullName} has joined the team.`);
    }
    mockStore.respondToInvitation(invitationId, true);
  } catch (syncErr) {
    console.warn('mockStore sync note:', syncErr);
  }

  emitSyncEvent('INVITATION_RESPONDED', { invitationId, status: 'accepted', teamId, chatId });
  return { success: true, teamId, teamName };
}

/**
 * Subscribes to real-time in-app notifications for the given user.
 * Combines Firebase Realtime Database with the cross-tab event bus.
 */
export function subscribeToUserNotifications(
  userId: string,
  callback: (notifications: RTDBNotification[]) => void
): () => void {
  let isMounted = true;

  const refreshNotifications = async () => {
    if (!isMounted) return;
    const combined: Record<string, RTDBNotification> = {};

    // 1. Fetch from RTDB
    if (rtdb && isFirebaseConfigured()) {
      try {
        const notifRef = ref(rtdb, `notifications/${userId}`);
        const snap = await get(notifRef);
        if (snap.exists()) {
          const val = snap.val();
          Object.values(val).forEach((n: any) => {
            combined[n.id] = n;
          });
        }
      } catch (err) {
        // Fallback gracefully
      }
    }

    // 2. Merge local storage notifications
    const local = getLocalStoreNotifications(userId);
    Object.values(local).forEach(n => {
      combined[n.id] = { ...combined[n.id], ...n };
    });

    const list = Object.values(combined).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    callback(list);
  };

  // Initial fetch
  refreshNotifications();

  // Firebase listener
  let notifRef: any = null;
  let listener: any = null;
  if (rtdb && isFirebaseConfigured()) {
    try {
      notifRef = ref(rtdb, `notifications/${userId}`);
      listener = onValue(notifRef, () => {
        if (isMounted) refreshNotifications();
      }, (err) => {
        console.warn('Notifications listener warning:', err?.message);
      });
    } catch {}
  }

  // Cross-tab storage event listener
  const handleStorage = (e: StorageEvent) => {
    if (e.key === RTDB_SYNC_EVENT || e.key?.startsWith(RTDB_LOCAL_NOTIFICATIONS_KEY)) {
      refreshNotifications();
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    isMounted = false;
    if (notifRef && listener) {
      try { off(notifRef, 'value', listener); } catch {}
    }
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * Subscribes to real-time invitations for the given user.
 */
export function subscribeToUserInvitations(
  userId: string,
  callback: (invitations: RTDBInvitation[]) => void
): () => void {
  let isMounted = true;

  const refreshInvitations = async () => {
    if (!isMounted) return;
    const combined: Record<string, RTDBInvitation> = {};

    if (rtdb && isFirebaseConfigured()) {
      try {
        const invsRef = ref(rtdb, 'invitations');
        const snap = await get(invsRef);
        if (snap.exists()) {
          const val = snap.val();
          Object.values(val).forEach((inv: any) => {
            if (inv.receiverId === userId || inv.inviteeId === userId) {
              combined[inv.id] = inv;
            }
          });
        }
      } catch {}
    }

    const local = getLocalStoreInvitations();
    Object.values(local).forEach(inv => {
      if (inv.receiverId === userId || (inv as any).inviteeId === userId) {
        combined[inv.id] = { ...combined[inv.id], ...inv };
      }
    });

    const list = Object.values(combined).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    callback(list);
  };

  refreshInvitations();

  let invsRef: any = null;
  let listener: any = null;
  if (rtdb && isFirebaseConfigured()) {
    try {
      invsRef = ref(rtdb, 'invitations');
      listener = onValue(invsRef, () => {
        if (isMounted) refreshInvitations();
      }, (err) => {
        console.warn('Invitations listener warning:', err?.message);
      });
    } catch {}
  }

  const handleStorage = (e: StorageEvent) => {
    if (e.key === RTDB_SYNC_EVENT || e.key === RTDB_LOCAL_INVITATIONS_KEY) {
      refreshInvitations();
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    isMounted = false;
    if (invsRef && listener) {
      try { off(invsRef, 'value', listener); } catch {}
    }
    window.removeEventListener('storage', handleStorage);
  };
}
