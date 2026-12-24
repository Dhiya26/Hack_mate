import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  runTransaction,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { Application, StudentProfile } from '../../types';

export async function submitApplication(
  teamId: string,
  teamName: string,
  applicant: StudentProfile,
  roleId: string,
  roleTitle: string,
  message: string,
  matchScore: number
): Promise<Application> {
  if (isFirebaseConfigured() && db) {
    const appRef = doc(collection(db, 'teams', teamId, 'applications'));
    const newApp: any = {
      id: appRef.id,
      teamId,
      teamName,
      applicantId: applicant.uid,
      applicantName: applicant.fullName,
      applicantAvatar: applicant.avatarUrl || '',
      roleId,
      roleTitle,
      message,
      matchScore,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    // Save to team's applications subcollection
    await setDoc(appRef, newApp);

    // Also mirror to user's myApplications subcollection for fast single-user lookup
    try {
      const userAppRef = doc(db, 'users', applicant.uid, 'myApplications', appRef.id);
      await setDoc(userAppRef, newApp);
    } catch (mirrorErr) {
      console.warn('Could not mirror user application:', mirrorErr);
    }

    // Notify team leader with direct intimation
    try {
      const teamDoc = await getDoc(doc(db, 'teams', teamId));
      const leaderId = teamDoc.data()?.createdBy || mockStore.getTeam(teamId)?.createdBy;
      if (leaderId) {
        const notifRef = doc(collection(db, 'users', leaderId, 'notifications'));
        await setDoc(notifRef, {
          id: notifRef.id,
          recipientId: leaderId,
          type: 'new_application',
          title: 'New Team Application',
          message: `${applicant.fullName} applied for ${roleTitle} in "${teamName}" (${matchScore}% match).`,
          actorId: applicant.uid,
          actorName: applicant.fullName,
          relatedEntityType: 'team',
          relatedEntityId: teamId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (notifErr) {
      console.warn('Could not send notification to leader:', notifErr);
    }

    // Mirror to mockStore so local subscribers & UI update instantly
    mockStore.applyToTeam(teamId, roleId, roleTitle, message, matchScore, applicant, appRef.id);

    return { ...newApp, id: appRef.id };
  }

  return mockStore.applyToTeam(teamId, roleId, roleTitle, message, matchScore, applicant);
}

export async function acceptApplication(
  teamId: string,
  applicationId: string
): Promise<boolean> {
  if (isFirebaseConfigured() && db) {
    const firestore = db;
    return runTransaction(firestore, async (transaction) => {
      const teamRef = doc(firestore, 'teams', teamId);
      const appRef = doc(firestore, 'teams', teamId, 'applications', applicationId);
      const chatRef = doc(firestore, 'chats', teamId);

      const teamSnap = await transaction.get(teamRef);
      const appSnap = await transaction.get(appRef);
      const chatSnap = await transaction.get(chatRef);

      if (!teamSnap.exists() || !appSnap.exists()) {
        throw new Error('Team or application not found');
      }

      const teamData = teamSnap.data();
      const appData = appSnap.data();

      if (teamData.memberCount >= teamData.teamSizeLimit) {
        throw new Error(`Team is full (${teamData.teamSizeLimit} max members).`);
      }

      const newMember = {
        userId: appData.applicantId,
        fullName: appData.applicantName,
        avatarUrl: appData.applicantAvatar || '',
        role: appData.roleTitle,
        membershipRole: 'member',
        joinedAt: new Date().toISOString(),
        status: 'active'
      };

      // Add to members subcollection
      const memberRef = doc(firestore, 'teams', teamId, 'members', appData.applicantId);
      transaction.set(memberRef, {
        ...newMember,
        joinedAt: serverTimestamp()
      });

      // Update main team document with updated count and member list
      const existingMembers = teamData.members || [];
      const updatedMembers = [...existingMembers.filter((m: any) => m.userId !== appData.applicantId), newMember];
      const existingMemberIds: string[] = teamData.memberIds || existingMembers.map((m: any) => m.userId) || [];
      const updatedMemberIds = Array.from(new Set([...existingMemberIds, teamData.createdBy, appData.applicantId].filter(Boolean)));

      transaction.update(teamRef, {
        memberCount: increment(1),
        members: updatedMembers,
        memberIds: updatedMemberIds,
        updatedAt: serverTimestamp()
      });

      // Maintain singular group chat for this team
      if (!chatSnap.exists()) {
        transaction.set(chatRef, {
          id: teamId,
          teamId,
          teamName: teamData.name,
          category: teamData.category || 'General',
          memberIds: updatedMemberIds,
          createdBy: teamData.createdBy,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastMessage: `${appData.applicantName} joined the squad!`,
          lastMessageAt: serverTimestamp(),
          lastSenderName: 'HackMate'
        });
      } else {
        const chatData = chatSnap.data() as any;
        const chatMemberIds = Array.from(new Set([...(chatData.memberIds || []), appData.applicantId]));
        transaction.update(chatRef, {
          memberIds: chatMemberIds,
          updatedAt: serverTimestamp(),
          lastMessage: `${appData.applicantName} joined the squad!`,
          lastMessageAt: serverTimestamp(),
          lastSenderName: 'HackMate'
        });
      }

      // Add join message to chat subcollection
      const msgRef = doc(collection(firestore, 'chats', teamId, 'messages'));
      transaction.set(msgRef, {
        id: msgRef.id,
        chatId: teamId,
        senderId: 'system',
        senderName: 'HackMate',
        senderAvatar: '',
        text: `${appData.applicantName} joined the squad as ${appData.roleTitle}. Group chat is active!`,
        createdAt: serverTimestamp()
      });

      // Update application status
      transaction.update(appRef, {
        status: 'accepted',
        updatedAt: serverTimestamp()
      });

      // Also update mirrored application in user subcollection
      const userAppRef = doc(firestore, 'users', appData.applicantId, 'myApplications', applicationId);
      transaction.update(userAppRef, {
        status: 'accepted',
        updatedAt: serverTimestamp()
      });

      // Send congratulations intimation notification to applicant
      const notifRef = doc(collection(firestore, 'users', appData.applicantId, 'notifications'));
      transaction.set(notifRef, {
        id: notifRef.id,
        recipientId: appData.applicantId,
        type: 'application_accepted',
        title: 'Application Accepted! 🎉',
        message: `Congratulations! You have joined "${teamData.name}" as ${appData.roleTitle}.`,
        actorId: teamData.createdBy,
        actorName: teamData.creatorName || 'Team Leader',
        relatedEntityType: 'team',
        relatedEntityId: teamId,
        isRead: false,
        createdAt: serverTimestamp()
      });

      // Also sync to mockStore
      mockStore.acceptApplication(applicationId);

      return true;
    });
  }

  return mockStore.acceptApplication(applicationId);
}

export async function rejectApplication(
  teamId: string,
  applicationId: string
): Promise<boolean> {
  if (isFirebaseConfigured() && db) {
    const appRef = doc(db, 'teams', teamId, 'applications', applicationId);
    const snap = await getDoc(appRef);
    if (!snap.exists()) return false;
    
    const appData = snap.data();
    await updateDoc(appRef, {
      status: 'rejected',
      updatedAt: serverTimestamp()
    });

    try {
      const userAppRef = doc(db, 'users', appData.applicantId, 'myApplications', applicationId);
      await updateDoc(userAppRef, {
        status: 'rejected',
        updatedAt: serverTimestamp()
      });
    } catch {}

    // Send rejection intimation notification to applicant
    try {
      const teamDoc = await getDoc(doc(db, 'teams', teamId));
      const teamName = teamDoc.data()?.name || mockStore.getTeam(teamId)?.name || 'the squad';
      const leaderId = teamDoc.data()?.createdBy || mockStore.getTeam(teamId)?.createdBy;
      const leaderName = teamDoc.data()?.creatorName || mockStore.getTeam(teamId)?.creatorName || 'Team Leader';
      
      const notifRef = doc(collection(db, 'users', appData.applicantId, 'notifications'));
      await setDoc(notifRef, {
        id: notifRef.id,
        recipientId: appData.applicantId,
        type: 'application_rejected',
        title: 'Application Update',
        message: `Your application to join "${teamName}" for ${appData.roleTitle || 'a position'} was reviewed and not selected.`,
        actorId: leaderId,
        actorName: leaderName,
        relatedEntityType: 'team',
        relatedEntityId: teamId,
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (notifErr) {
      console.warn('Could not send rejection notification:', notifErr);
    }

    // Also sync to mockStore
    mockStore.rejectApplication(applicationId);

    return true;
  }

  return mockStore.rejectApplication(applicationId);
}

export async function getTeamApplications(teamId: string): Promise<Application[]> {
  const mockApps = mockStore.getApplicationsForTeam(teamId);
  if (isFirebaseConfigured() && db) {
    try {
      const appsSnap = await getDocs(collection(db, 'teams', teamId, 'applications'));
      const fsApps = appsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Application));
      const seen = new Set(fsApps.map(a => a.id));
      const merged = [...fsApps];
      for (const ma of mockApps) {
        if (!seen.has(ma.id)) {
          merged.push(ma);
        }
      }
      return merged;
    } catch (err) {
      console.warn('Error reading team applications:', err);
    }
  }

  return mockApps;
}

export async function getUserApplications(userId: string): Promise<Application[]> {
  const mockApps = mockStore.getUserApplications(userId);
  if (isFirebaseConfigured() && db) {
    try {
      // Look up mirrored applications from user subcollection
      const userAppsSnap = await getDocs(collection(db, 'users', userId, 'myApplications'));
      if (!userAppsSnap.empty) {
        const fsApps = userAppsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Application));
        const seen = new Set(fsApps.map(a => a.id));
        const merged = [...fsApps];
        for (const ma of mockApps) {
          if (!seen.has(ma.id)) {
            merged.push(ma);
          }
        }
        return merged;
      }
    } catch (err) {
      console.warn('Error reading user applications:', err);
    }
  }

  return mockApps;
}
