import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { Team, SkillGapItem, StudentProfile, OpenRole, TeamMember } from '../../types';

export async function getAllTeams(): Promise<Team[]> {
  if (isFirebaseConfigured() && db) {
    try {
      const colRef = collection(db, 'teams');
      const snap = await getDocs(colRef);
      const firestoreTeams = snap.docs.map(d => ({ id: d.id, ...d.data() } as Team));
      
      if (firestoreTeams.length > 0) {
        // Also combine with mock teams that don't collide with Firestore IDs
        const existingIds = new Set(firestoreTeams.map(t => t.id));
        const combined = [...firestoreTeams];
        mockStore.getAllTeams().forEach(mt => {
          if (!existingIds.has(mt.id)) {
            combined.push(mt);
          }
        });
        return combined;
      }
    } catch (err) {
      console.warn('Error reading teams from Firestore:', err);
    }
  }

  return mockStore.getAllTeams();
}

export async function getTeam(teamId: string): Promise<Team | null> {
  if (isFirebaseConfigured() && db) {
    try {
      const docRef = doc(db, 'teams', teamId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        
        // fetch members subcollection
        let members: any[] = data.members || [];
        try {
          const membersSnap = await getDocs(collection(db, 'teams', teamId, 'members'));
          if (!membersSnap.empty) {
            members = membersSnap.docs.map(m => m.data());
          }
        } catch {}

        // fetch open roles subcollection
        let openRoles: any[] = data.openRoles || [];
        try {
          const rolesSnap = await getDocs(collection(db, 'teams', teamId, 'openRoles'));
          if (!rolesSnap.empty) {
            openRoles = rolesSnap.docs.map(r => ({ id: r.id, ...r.data() }));
          }
        } catch {}

        const fetchedTeam = {
          id: snap.id,
          ...data,
          members,
          openRoles
        } as Team;
        const idx = mockStore.teams.findIndex(t => t.id === snap.id);
        if (idx >= 0) {
          mockStore.teams[idx] = fetchedTeam;
        } else {
          mockStore.teams.unshift(fetchedTeam);
        }
        return fetchedTeam;
      }
    } catch (err) {
      console.warn('Error reading team from Firestore:', err);
    }
  }

  return mockStore.getTeam(teamId) || null;
}

export async function createTeam(teamData: Partial<Team>, leader: StudentProfile): Promise<Team> {
  if (isFirebaseConfigured() && db) {
    const teamRef = doc(collection(db, 'teams'));
    
    const initialMember: TeamMember = {
      userId: leader.uid,
      fullName: leader.fullName,
      avatarUrl: leader.avatarUrl || '',
      role: 'Team Leader',
      membershipRole: 'leader',
      joinedAt: new Date().toISOString(),
      status: 'active'
    };

    const newTeam: any = {
      ...teamData,
      id: teamRef.id,
      createdBy: leader.uid,
      creatorName: leader.fullName,
      creatorAvatar: leader.avatarUrl || '',
      collegeId: leader.collegeId || '',
      collegeName: leader.collegeName || '',
      memberCount: 1,
      members: [initialMember],
      memberIds: [leader.uid],
      openRoles: teamData.openRoles || [],
      status: 'recruiting',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    await setDoc(teamRef, newTeam);

    // Initialize the team's singular group chat
    try {
      const chatRef = doc(db, 'chats', teamRef.id);
      await setDoc(chatRef, {
        id: teamRef.id,
        teamId: teamRef.id,
        teamName: newTeam.name,
        category: newTeam.category || 'General',
        memberIds: [leader.uid],
        createdBy: leader.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastMessage: 'Squad created! Group chat is ready.',
        lastMessageAt: serverTimestamp(),
        lastSenderName: 'HackMate'
      });

      const msgRef = doc(collection(db, 'chats', teamRef.id, 'messages'));
      await setDoc(msgRef, {
        id: msgRef.id,
        chatId: teamRef.id,
        senderId: 'system',
        senderName: 'HackMate',
        senderAvatar: '',
        text: `Welcome to ${newTeam.name}! Group chat is active. Invite members to collaborate.`,
        createdAt: serverTimestamp()
      });
    } catch (chatErr) {
      console.warn('Could not initialize squad chat:', chatErr);
    }

    // Also add to members subcollection for granular rules access
    try {
      const memberRef = doc(db, 'teams', teamRef.id, 'members', leader.uid);
      await setDoc(memberRef, {
        ...initialMember,
        joinedAt: serverTimestamp()
      });
    } catch (memErr) {
      console.warn('Could not write member subcollection:', memErr);
    }

    // Add open roles to subcollection
    if (teamData.openRoles && teamData.openRoles.length > 0) {
      for (const role of teamData.openRoles) {
        try {
          const roleRef = doc(collection(db, 'teams', teamRef.id, 'openRoles'));
          await setDoc(roleRef, {
            ...role,
            id: roleRef.id,
            status: 'open',
            createdAt: serverTimestamp()
          });
        } catch {}
      }
    }

    const createdTeam: Team = {
      ...newTeam,
      id: teamRef.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Mirror to mockStore so local state & navigation instantly identify creator
    const existingIdx = mockStore.teams.findIndex(t => t.id === teamRef.id);
    if (existingIdx >= 0) {
      mockStore.teams[existingIdx] = createdTeam;
    } else {
      mockStore.teams.unshift(createdTeam);
    }
    mockStore.ensureGroupChat(teamRef.id, newTeam.name, [leader.uid], leader.uid);

    return createdTeam;
  }

  return mockStore.createTeam(teamData, leader);
}

export async function updateTeam(teamId: string, updates: Partial<Team>): Promise<void> {
  if (isFirebaseConfigured() && db) {
    const teamRef = doc(db, 'teams', teamId);
    await updateDoc(teamRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
    return;
  }
}

export async function deleteTeam(teamId: string): Promise<void> {
  if (isFirebaseConfigured() && db) {
    const teamRef = doc(db, 'teams', teamId);
    await deleteDoc(teamRef);
    return;
  }
}

/**
 * Team Skill-Gap Analysis
 * Evaluates required skills vs existing team member skills.
 * Identifies covered, partially-covered, and missing capabilities,
 * and recommends students who can fill those exact missing gaps.
 */
export function analyzeTeamSkillGaps(
  team: Team,
  candidateStudents: StudentProfile[]
): SkillGapItem[] {
  const required = team.requiredSkills || [];
  const members = team.members || [];
  
  // Collect all skills of existing team members
  const memberSkillsMap = new Map<string, string[]>(); // skill -> [member names]
  
  // Look up student profiles for members in candidate list
  members.forEach(member => {
    const memberProfile = candidateStudents.find(s => s.uid === member.userId);
    if (memberProfile) {
      (memberProfile.skills || []).forEach(sk => {
        const key = sk.name.toLowerCase();
        if (!memberSkillsMap.has(key)) {
          memberSkillsMap.set(key, []);
        }
        memberSkillsMap.get(key)!.push(member.fullName);
      });
    }
  });

  return required.map(skillName => {
    const normalized = skillName.toLowerCase();
    
    // Check if covered
    let status: 'covered' | 'partially-covered' | 'missing' = 'missing';
    let coveredBy: string[] = [];

    for (const [memSkill, memNames] of memberSkillsMap.entries()) {
      if (memSkill.includes(normalized) || normalized.includes(memSkill)) {
        status = 'covered';
        coveredBy = memNames;
        break;
      }
    }

    // If missing, find candidate students who have this skill
    let recommended: StudentProfile[] = [];
    if (status === 'missing') {
      recommended = candidateStudents
        .filter(st => {
          // Exclude existing members
          if (members.some(m => m.userId === st.uid)) return false;
          return (st.skills || []).some(sk => 
            sk.name.toLowerCase().includes(normalized) || 
            normalized.includes(sk.name.toLowerCase())
          );
        })
        .slice(0, 3);
    }

    return {
      skill: skillName,
      status,
      coveredBy: coveredBy.length > 0 ? coveredBy : undefined,
      recommendedStudents: recommended.length > 0 ? recommended : undefined
    };
  });
}
