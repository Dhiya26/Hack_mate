import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  where,
  runTransaction,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db, auth, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { Invitation, StudentProfile, Team, TeamMember } from '../../types';

export async function sendInvitation(
  team: Team,
  inviter: StudentProfile,
  invitee: StudentProfile,
  roleTitle: string
): Promise<Invitation> {
  if (isFirebaseConfigured() && db) {
    const invRef = doc(collection(db, 'invitations'));
    const newInv: any = {
      id: invRef.id,
      teamId: team.id,
      teamName: team.name,
      roleTitle,
      inviterId: inviter.uid,
      inviterName: inviter.fullName,
      inviteeId: invitee.uid,
      inviteeName: invitee.fullName,
      inviteeAvatar: invitee.avatarUrl || '',
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(invRef, newInv);

    // Notify invitee
    try {
      const notifRef = doc(collection(db, 'users', invitee.uid, 'notifications'));
      await setDoc(notifRef, {
        id: notifRef.id,
        type: 'team_invitation',
        title: 'Team Invitation Received! ✉️',
        message: `${inviter.fullName} invited you to join "${team.name}" as ${roleTitle}.`,
        actorId: inviter.uid,
        actorName: inviter.fullName,
        relatedEntityType: 'team',
        relatedEntityId: team.id,
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (notifErr) {
      console.warn('Could not write invitation notification:', notifErr);
    }

    return { ...newInv, id: invRef.id };
  }

  // Fallback
  const newInv: Invitation = {
    id: `inv-${Date.now()}`,
    teamId: team.id,
    teamName: team.name,
    roleTitle,
    inviterId: inviter.uid,
    inviterName: inviter.fullName,
    inviteeId: invitee.uid,
    inviteeName: invitee.fullName,
    inviteeAvatar: invitee.avatarUrl,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  mockStore.getInvitationsForUser(invitee.uid).unshift(newInv);
  return newInv;
}

export async function getUserInvitations(userId: string): Promise<Invitation[]> {
  if (isFirebaseConfigured() && db) {
    try {
      const q = query(
        collection(db, 'invitations'),
        where('inviteeId', '==', userId),
        where('status', '==', 'pending')
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Invitation));
    } catch (err) {
      console.warn('Error reading invitations from Firestore:', err);
    }
  }

  return mockStore.getInvitationsForUser(userId);
}

export interface RespondInvitationResult {
  success: boolean;
  teamId?: string;
  teamName?: string;
  error?: string;
}

/**
 * Atomic Invitation Acceptance & Real-time Group Chat Creation
 *
 * Workflow:
 * 1. Verifies that the invitation is still pending.
 * 2. Verifies that the recipient matches the authenticated user.
 * 3. Adds the user to the team roster and memberIds array without duplicates.
 * 4. Automatically creates or updates the team's singular group chat (keyed by teamId).
 * 5. Appends a join message into chats/{teamId}/messages.
 * 6. Updates invitation status to 'accepted'.
 * 7. Sends real-time notification to the team inviter.
 */
export async function respondToInvitation(
  invitationId: string,
  accept: boolean
): Promise<RespondInvitationResult> {
  if (isFirebaseConfigured() && db) {
    const firestore = db;
    try {
      const currentAuthUser = auth?.currentUser;

      return await runTransaction(firestore, async (transaction) => {
        const invRef = doc(firestore, 'invitations', invitationId);
        const invSnap = await transaction.get(invRef);

        if (!invSnap.exists()) {
          throw new Error('Invitation not found.');
        }

        const invData = invSnap.data() as any;

        // Verify recipient identity
        if (currentAuthUser && invData.inviteeId !== currentAuthUser.uid) {
          throw new Error('Unauthorized: You are not the intended recipient of this invitation.');
        }

        // Verify pending status
        if (invData.status !== 'pending') {
          return {
            success: false,
            error: `Invitation is no longer pending (current status: ${invData.status}).`
          };
        }

        // Handle decline / rejection
        if (!accept) {
          transaction.update(invRef, {
            status: 'declined',
            respondedAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
          return { success: true };
        }

        // Acceptance workflow
        const teamRef = doc(firestore, 'teams', invData.teamId);
        const teamSnap = await transaction.get(teamRef);

        if (!teamSnap.exists()) {
          throw new Error('Team no longer exists.');
        }

        const teamData = teamSnap.data() as any;

        // Pre-read chat document to satisfy read-before-write transaction rule
        const chatRef = doc(firestore, 'chats', invData.teamId);
        const chatSnap = await transaction.get(chatRef);

        // Prepare new team member
        const newMember: TeamMember = {
          userId: invData.inviteeId,
          fullName: invData.inviteeName,
          avatarUrl: invData.inviteeAvatar || '',
          role: invData.roleTitle || 'Team Member',
          membershipRole: 'member',
          joinedAt: new Date().toISOString(),
          status: 'active'
        };

        const existingMembers: TeamMember[] = teamData.members || [];
        const isAlreadyMember = existingMembers.some(m => m.userId === invData.inviteeId);
        const updatedMembers = isAlreadyMember
          ? existingMembers
          : [...existingMembers, newMember];

        const existingMemberIds: string[] = teamData.memberIds || existingMembers.map(m => m.userId) || [];
        const updatedMemberIds = Array.from(
          new Set([...existingMemberIds, teamData.createdBy, invData.inviteeId].filter(Boolean))
        );

        // Update team document
        transaction.update(teamRef, {
          memberCount: isAlreadyMember ? (teamData.memberCount || 1) : increment(1),
          members: updatedMembers,
          memberIds: updatedMemberIds,
          updatedAt: serverTimestamp()
        });

        // Add member subcollection document
        const memberSubRef = doc(firestore, 'teams', invData.teamId, 'members', invData.inviteeId);
        transaction.set(memberSubRef, {
          ...newMember,
          joinedAt: serverTimestamp()
        });

        // Mark invitation accepted
        transaction.update(invRef, {
          status: 'accepted',
          respondedAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });

        // Ensure single group chat for team
        const teamTitle = teamData.name || invData.teamName || 'Squad Chat';
        const teamCat = teamData.category || 'General';

        if (!chatSnap.exists()) {
          transaction.set(chatRef, {
            id: invData.teamId,
            teamId: invData.teamId,
            teamName: teamTitle,
            category: teamCat,
            memberIds: updatedMemberIds,
            createdBy: teamData.createdBy || invData.inviterId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastMessage: `${invData.inviteeName} joined the squad!`,
            lastMessageAt: serverTimestamp(),
            lastSenderName: 'HackMate'
          });
        } else {
          const chatData = chatSnap.data() as any;
          const chatMemberIds = Array.from(
            new Set([...(chatData.memberIds || []), ...updatedMemberIds])
          );
          transaction.update(chatRef, {
            memberIds: chatMemberIds,
            updatedAt: serverTimestamp(),
            lastMessage: `${invData.inviteeName} joined the squad!`,
            lastMessageAt: serverTimestamp(),
            lastSenderName: 'HackMate'
          });
        }

        // Post join message to chat subcollection
        const msgRef = doc(collection(firestore, 'chats', invData.teamId, 'messages'));
        transaction.set(msgRef, {
          id: msgRef.id,
          chatId: invData.teamId,
          senderId: 'system',
          senderName: 'HackMate',
          senderAvatar: '',
          text: `${invData.inviteeName} joined the squad as ${invData.roleTitle || 'Team Member'}. Group chat is ready!`,
          createdAt: serverTimestamp()
        });

        // Send notification to the inviter
        if (invData.inviterId) {
          const notifRef = doc(collection(firestore, 'users', invData.inviterId, 'notifications'));
          transaction.set(notifRef, {
            id: notifRef.id,
            type: 'invitation_accepted',
            title: 'Invitation Accepted! 🤝',
            message: `${invData.inviteeName} accepted your invitation to join "${teamTitle}". Group chat is now ready!`,
            actorId: invData.inviteeId,
            actorName: invData.inviteeName,
            relatedEntityType: 'team',
            relatedEntityId: invData.teamId,
            isRead: false,
            createdAt: serverTimestamp()
          });
        }

        return {
          success: true,
          teamId: invData.teamId,
          teamName: teamTitle
        };
      });
    } catch (err: any) {
      console.error('Error responding to invitation transaction:', err);
      return {
        success: false,
        error: err.message || 'Failed to process invitation.'
      };
    }
  }

  // Fallback to mock store
  const mockSuccess = mockStore.respondToInvitation(invitationId, accept);
  const mockInv = mockStore.invitations.find(i => i.id === invitationId);
  return {
    success: mockSuccess,
    teamId: mockInv?.teamId,
    teamName: mockInv?.teamName
  };
}
