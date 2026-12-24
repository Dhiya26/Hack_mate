import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  arrayUnion,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { ref, get, set, push, onValue, off, update } from 'firebase/database';
import { db, rtdb, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { ChatGroup, ChatMessage, StudentProfile } from '../../types';

/**
 * Ensures a group chat exists for the given team ID.
 * If it doesn't exist, fetches the team data and creates it with existing members.
 * If it exists and new member IDs are provided, updates the chat's memberIds.
 */
export async function ensureGroupChat(
  teamId: string,
  teamName?: string,
  memberIds?: string[],
  createdBy?: string
): Promise<ChatGroup> {
  if (isFirebaseConfigured() && db) {
    const chatRef = doc(db, 'chats', teamId);
    const snap = await getDoc(chatRef);

    if (snap.exists()) {
      const data = snap.data() as ChatGroup;
      if (memberIds && memberIds.length > 0) {
        const missing = memberIds.filter(id => !data.memberIds?.includes(id));
        if (missing.length > 0) {
          await updateDoc(chatRef, {
            memberIds: arrayUnion(...missing),
            updatedAt: serverTimestamp()
          });
          data.memberIds = Array.from(new Set([...(data.memberIds || []), ...missing]));
        }
      }
      return { ...data, id: snap.id };
    }

    // Chat does not exist yet: fetch team document to get complete details
    let finalTeamName = teamName || 'Squad Chat';
    let finalCreatedBy = createdBy || '';
    let finalMemberIds: string[] = memberIds || [];
    let finalCategory = 'General';
    let finalProjectTitle = '';
    let finalDescription = '';

    try {
      const teamSnap = await getDoc(doc(db, 'teams', teamId));
      if (teamSnap.exists()) {
        const teamData = teamSnap.data();
        finalTeamName = teamData.name || finalTeamName;
        finalCreatedBy = teamData.createdBy || finalCreatedBy;
        finalCategory = teamData.category || finalCategory;
        finalProjectTitle = teamData.projectTitle || '';
        finalDescription = teamData.description || '';

        const teamMemberIds: string[] = teamData.memberIds || [];
        const memberListIds: string[] = (teamData.members || []).map((m: any) => m.userId);
        finalMemberIds = Array.from(
          new Set([...finalMemberIds, ...teamMemberIds, ...memberListIds, finalCreatedBy].filter(Boolean))
        );
      }
    } catch (err) {
      console.warn('Could not read team for chat creation:', err);
    }

    if (finalMemberIds.length === 0 && finalCreatedBy) {
      finalMemberIds.push(finalCreatedBy);
    }

    const newChat: any = {
      id: teamId,
      teamId,
      teamName: finalTeamName,
      projectTitle: finalProjectTitle,
      description: finalDescription,
      category: finalCategory,
      memberIds: finalMemberIds,
      createdBy: finalCreatedBy,
      adminId: finalCreatedBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastMessage: 'Squad group chat ready. Welcome!',
      lastMessageAt: serverTimestamp(),
      lastSenderName: 'HackMate',
      pinnedMessages: [],
      sharedFiles: []
    };

    await setDoc(chatRef, newChat);

    // Seed welcome message in subcollection
    try {
      const welcomeMsgRef = doc(collection(db, 'chats', teamId, 'messages'));
      await setDoc(welcomeMsgRef, {
        id: welcomeMsgRef.id,
        chatId: teamId,
        senderId: 'system',
        senderName: 'HackMate',
        senderAvatar: '',
        text: `Welcome to the "${finalTeamName}" squad group chat! Real-time messaging is now active.`,
        createdAt: serverTimestamp()
      });
    } catch (msgErr) {
      console.warn('Could not write initial welcome message:', msgErr);
    }

    return { ...newChat, id: teamId };
  }

  // Fallback to mock store
  return mockStore.ensureGroupChat(teamId, teamName, memberIds, createdBy);
}

/**
 * Subscribes to all chat groups the given user is a member of.
 */
export function subscribeToUserChats(
  userId: string,
  callback: (chats: ChatGroup[]) => void
): Unsubscribe {
  let isMounted = true;
  let firestoreChats: ChatGroup[] = [];
  let rtdbChats: ChatGroup[] = [];
  let mockChats: ChatGroup[] = mockStore.getUserChats(userId);

  const emitCombined = () => {
    if (!isMounted) return;
    const map = new Map<string, ChatGroup>();

    // 1. Mock / Local store chats
    for (const c of mockChats) {
      if (c && c.teamId) map.set(c.teamId, c);
    }

    // 2. Firestore chats
    for (const c of firestoreChats) {
      if (c && c.teamId) map.set(c.teamId, { ...map.get(c.teamId), ...c });
    }

    // 3. RTDB chats
    for (const c of rtdbChats) {
      if (c && c.teamId) map.set(c.teamId, { ...map.get(c.teamId), ...c });
    }

    const combined = Array.from(map.values());
    combined.sort((a, b) => {
      const getTimestamp = (val: any) => {
        if (!val) return 0;
        if (typeof val.toMillis === 'function') return val.toMillis();
        if (typeof val === 'number') return val;
        if (val.seconds) return val.seconds * 1000;
        return new Date(val).getTime() || 0;
      };
      return getTimestamp(b.lastMessageAt) - getTimestamp(a.lastMessageAt);
    });

    callback(combined);
  };

  // Immediate emit
  emitCombined();

  // RTDB Listener
  let rtdbChatsRef: any = null;
  let rtdbListener: any = null;
  if (rtdb && isFirebaseConfigured()) {
    try {
      rtdbChatsRef = ref(rtdb, 'chats');
      rtdbListener = onValue(rtdbChatsRef, (snap) => {
        if (snap.exists()) {
          const val = snap.val();
          const list: ChatGroup[] = [];
          Object.entries(val).forEach(([chatId, data]: [string, any]) => {
            const isMember = (data.members && data.members[userId] === true) ||
                             (data.memberIds && data.memberIds.includes(userId)) ||
                             data.createdBy === userId;
            if (isMember) {
              const teamKey = data.teamId || chatId.replace('chat_', '');
              list.push({
                id: teamKey,
                teamId: teamKey,
                teamName: data.teamName || 'Squad Chat',
                category: data.category || 'General',
                memberIds: data.members ? Object.keys(data.members) : (data.memberIds || []),
                createdBy: data.createdBy || '',
                createdAt: data.createdAt,
                updatedAt: data.updatedAt,
                lastMessage: data.lastMessage || 'No messages yet',
                lastMessageAt: data.lastMessageTimestamp || data.lastMessageAt || data.updatedAt,
                lastSenderId: data.lastSenderId || '',
                lastSenderName: data.lastSenderName || '',
                unreadCount: 0
              } as ChatGroup);
            }
          });
          rtdbChats = list;
          emitCombined();
        }
      }, (err) => {
        console.warn('RTDB chats listener notice:', err);
      });
    } catch (e) {
      console.warn('RTDB chats subscribe notice:', e);
    }
  }

  // Firestore Listener
  let unsubFirestore: Unsubscribe = () => {};
  if (isFirebaseConfigured() && db) {
    try {
      const chatsQuery = query(
        collection(db, 'chats'),
        where('memberIds', 'array-contains', userId)
      );

      unsubFirestore = onSnapshot(
        chatsQuery,
        (snapshot) => {
          firestoreChats = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              teamId: docSnap.id,
              teamName: data.teamName || 'Squad Chat',
              category: data.category || 'General',
              memberIds: data.memberIds || [],
              createdBy: data.createdBy || '',
              createdAt: data.createdAt,
              updatedAt: data.updatedAt,
              lastMessage: data.lastMessage || 'No messages yet',
              lastMessageAt: data.lastMessageAt || data.updatedAt || data.createdAt,
              lastSenderId: data.lastSenderId || '',
              lastSenderName: data.lastSenderName || '',
              unreadCount: 0
            } as ChatGroup;
          });
          emitCombined();
        },
        (error) => {
          console.warn('Firestore chats listener warning:', error);
        }
      );
    } catch (err) {
      console.warn('Firestore chat listener setup:', err);
    }
  }

  // Mock store listener
  const unsubMock = mockStore.subscribeToUserChats(userId, (mChats) => {
    mockChats = mChats;
    emitCombined();
  });

  // Cross-tab storage event
  const handleStorage = (e: StorageEvent) => {
    if (e.key === 'hackmate_rtdb_sync_event') {
      mockChats = mockStore.getUserChats(userId);
      emitCombined();
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    isMounted = false;
    if (rtdbChatsRef && rtdbListener) {
      try { off(rtdbChatsRef, 'value', rtdbListener); } catch {}
    }
    unsubFirestore();
    unsubMock();
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * Subscribes to real-time messages within a specific team chat.
 */
export function subscribeToMessages(
  teamId: string,
  callback: (messages: ChatMessage[]) => void
): Unsubscribe {
  let isMounted = true;
  let firestoreMsgs: ChatMessage[] = [];
  let rtdbMsgs: ChatMessage[] = [];
  let mockMsgs: ChatMessage[] = mockStore.getMessages(teamId);

  const emitCombined = () => {
    if (!isMounted) return;
    const map = new Map<string, ChatMessage>();

    for (const m of mockMsgs) {
      if (m && m.id) map.set(m.id, m);
    }
    for (const m of firestoreMsgs) {
      if (m && m.id) map.set(m.id, { ...map.get(m.id), ...m });
    }
    for (const m of rtdbMsgs) {
      if (m && m.id) map.set(m.id, { ...map.get(m.id), ...m });
    }

    const combined = Array.from(map.values());
    combined.sort((a, b) => {
      const timeA = typeof a.createdAt === 'number' ? a.createdAt : new Date(a.createdAt || 0).getTime();
      const timeB = typeof b.createdAt === 'number' ? b.createdAt : new Date(b.createdAt || 0).getTime();
      return timeA - timeB;
    });

    callback(combined);
  };

  emitCombined();

  // 1. RTDB listener
  let rtdbRef1: any = null;
  let rtdbListener1: any = null;
  if (rtdb && isFirebaseConfigured()) {
    try {
      const chatId = teamId.startsWith('chat_') ? teamId : `chat_${teamId}`;
      rtdbRef1 = ref(rtdb, `chats/${chatId}/messages`);
      rtdbListener1 = onValue(rtdbRef1, (snap) => {
        if (snap.exists()) {
          const val = snap.val();
          rtdbMsgs = Object.entries(val).map(([id, data]: [string, any]) => ({
            id,
            chatId: teamId,
            senderId: data.senderId,
            senderName: data.senderName,
            senderAvatar: data.senderAvatar || '',
            text: data.text,
            createdAt: data.timestamp || data.createdAt || Date.now(),
            isEdited: false,
            isDeleted: false,
            isPinned: false,
            reactions: {},
            readBy: [data.senderId]
          } as ChatMessage));
          emitCombined();
        }
      }, (err) => {
        console.warn('RTDB messages listener note:', err);
      });
    } catch (e) {}
  }

  // 2. Firestore listener
  let unsubFirestore: Unsubscribe = () => {};
  if (isFirebaseConfigured() && db) {
    try {
      const messagesQuery = query(
        collection(db, 'chats', teamId, 'messages'),
        orderBy('createdAt', 'asc')
      );

      unsubFirestore = onSnapshot(
        messagesQuery,
        (snapshot) => {
          firestoreMsgs = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              chatId: teamId,
              senderId: data.senderId,
              senderName: data.senderName,
              senderAvatar: data.senderAvatar || '',
              text: data.text,
              createdAt: data.createdAt,
              isEdited: data.isEdited || false,
              isDeleted: data.isDeleted || false,
              isPinned: data.isPinned || false,
              pinnedAt: data.pinnedAt,
              pinnedBy: data.pinnedBy,
              isAnnouncement: data.isAnnouncement || false,
              replyTo: data.replyTo,
              reactions: data.reactions || {},
              attachments: data.attachments || [],
              poll: data.poll,
              readBy: data.readBy || []
            } as ChatMessage;
          });
          emitCombined();
        },
        (error) => {
          console.warn('Error in Firestore subscribeToMessages listener:', error);
        }
      );
    } catch (err) {
      console.warn('Could not initialize Firestore messages listener:', err);
    }
  }

  // 3. Mock store listener
  const unsubMock = mockStore.subscribeToMessages(teamId, (mMsgs) => {
    mockMsgs = mMsgs;
    emitCombined();
  });

  const handleStorage = (e: StorageEvent) => {
    if (e.key === 'hackmate_rtdb_sync_event') {
      mockMsgs = mockStore.getMessages(teamId);
      emitCombined();
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    isMounted = false;
    if (rtdbRef1 && rtdbListener1) {
      try { off(rtdbRef1, 'value', rtdbListener1); } catch {}
    }
    unsubFirestore();
    unsubMock();
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * Sends a new message in the specified team group chat.
 */
export async function sendMessage(
  teamId: string,
  sender: { uid: string; fullName: string; avatarUrl?: string },
  text: string,
  extra?: {
    replyTo?: any;
    attachments?: any[];
    poll?: any;
    isAnnouncement?: boolean;
  }
): Promise<ChatMessage> {
  const trimmed = text.trim();
  if (!trimmed && (!extra?.attachments || extra.attachments.length === 0) && !extra?.poll) {
    throw new Error('Message cannot be empty');
  }

  if (isFirebaseConfigured() && db) {
    const msgRef = doc(collection(db, 'chats', teamId, 'messages'));
    const newMsg: any = {
      id: msgRef.id,
      chatId: teamId,
      senderId: sender.uid,
      senderName: sender.fullName,
      senderAvatar: sender.avatarUrl || '',
      text: trimmed,
      createdAt: serverTimestamp(),
      reactions: {},
      isAnnouncement: extra?.isAnnouncement || false,
      readBy: [sender.uid]
    };

    if (extra?.replyTo) {
      newMsg.replyTo = extra.replyTo;
    }
    if (extra?.attachments && extra.attachments.length > 0) {
      newMsg.attachments = extra.attachments;
    }
    if (extra?.poll) {
      newMsg.poll = extra.poll;
    }

    await setDoc(msgRef, newMsg);

    // Update parent chat document for preview and activity sorting
    try {
      const previewText = extra?.poll 
        ? `📊 Poll: ${extra.poll.question}` 
        : (extra?.isAnnouncement ? `📢 Announcement: ${trimmed}` : (trimmed.length > 80 ? trimmed.substring(0, 80) + '...' : trimmed));

      const chatRef = doc(db, 'chats', teamId);
      const updatePayload: any = {
        lastMessage: previewText,
        lastMessageAt: serverTimestamp(),
        lastSenderId: sender.uid,
        lastSenderName: sender.fullName,
        updatedAt: serverTimestamp()
      };

      if (extra?.attachments && extra.attachments.length > 0) {
        const fileItems = extra.attachments.map((att: any) => ({
          id: att.id,
          name: att.name,
          type: att.type,
          url: att.url,
          uploadedBy: sender.uid,
          uploadedByName: sender.fullName,
          uploadedAt: new Date().toISOString(),
          size: att.size || ''
        }));
        updatePayload.sharedFiles = arrayUnion(...fileItems);
      }

      await updateDoc(chatRef, updatePayload);
    } catch (chatUpdateErr) {
      console.warn('Could not update parent chat preview:', chatUpdateErr);
    }

    // Mirror to RTDB
    if (rtdb && isFirebaseConfigured()) {
      try {
        const chatId = teamId.startsWith('chat_') ? teamId : `chat_${teamId}`;
        const newRtdbRef = push(ref(rtdb, `chats/${chatId}/messages`));
        await set(newRtdbRef, {
          id: newRtdbRef.key || msgRef.id,
          chatId,
          teamId,
          senderId: sender.uid,
          senderName: sender.fullName,
          text: trimmed,
          timestamp: Date.now(),
          type: 'text'
        });
        await update(ref(rtdb, `chats/${chatId}`), {
          lastMessage: trimmed,
          lastMessageTimestamp: Date.now()
        });
      } catch (e) {}
    }

    try {
      mockStore.sendMessage(teamId, sender, trimmed);
      localStorage.setItem('hackmate_rtdb_sync_event', JSON.stringify({ type: 'MESSAGE_SENT', teamId, time: Date.now() }));
    } catch {}

    return {
      ...newMsg,
      createdAt: new Date().toISOString()
    };
  }

  const fallbackMsg = mockStore.sendMessage(teamId, sender, trimmed);
  try {
    localStorage.setItem('hackmate_rtdb_sync_event', JSON.stringify({ type: 'MESSAGE_SENT', teamId, time: Date.now() }));
  } catch {}
  return fallbackMsg;
}

/**
 * Toggle emoji reaction on a message
 */
export async function toggleEmojiReaction(
  teamId: string,
  messageId: string,
  emoji: string,
  userId: string
): Promise<void> {
  if (isFirebaseConfigured() && db) {
    try {
      const msgRef = doc(db, 'chats', teamId, 'messages', messageId);
      const snap = await getDoc(msgRef);
      if (snap.exists()) {
        const data = snap.data();
        const reactions = { ...(data.reactions || {}) };
        const currentList: string[] = reactions[emoji] || [];
        
        if (currentList.includes(userId)) {
          reactions[emoji] = currentList.filter(id => id !== userId);
          if (reactions[emoji].length === 0) {
            delete reactions[emoji];
          }
        } else {
          reactions[emoji] = [...currentList, userId];
        }

        await updateDoc(msgRef, { reactions });
      }
    } catch (err) {
      console.warn('Could not toggle reaction in Firestore:', err);
    }
  }
}

/**
 * Edit own message text
 */
export async function editMessage(
  teamId: string,
  messageId: string,
  newText: string
): Promise<void> {
  const trimmed = newText.trim();
  if (!trimmed) return;

  if (isFirebaseConfigured() && db) {
    try {
      const msgRef = doc(db, 'chats', teamId, 'messages', messageId);
      await updateDoc(msgRef, {
        text: trimmed,
        isEdited: true,
        editedAt: serverTimestamp()
      });
    } catch (err) {
      console.warn('Could not edit message in Firestore:', err);
    }
  }
}

/**
 * Delete own message
 */
export async function deleteMessage(
  teamId: string,
  messageId: string
): Promise<void> {
  if (isFirebaseConfigured() && db) {
    try {
      const msgRef = doc(db, 'chats', teamId, 'messages', messageId);
      await updateDoc(msgRef, {
        text: 'This message was deleted.',
        isDeleted: true
      });
    } catch (err) {
      console.warn('Could not delete message in Firestore:', err);
    }
  }
}

/**
 * Toggle pin message in group
 */
export async function togglePinMessage(
  teamId: string,
  messageId: string,
  userId: string,
  isPinned: boolean
): Promise<void> {
  if (isFirebaseConfigured() && db) {
    try {
      const msgRef = doc(db, 'chats', teamId, 'messages', messageId);
      await updateDoc(msgRef, {
        isPinned: isPinned,
        pinnedAt: isPinned ? serverTimestamp() : null,
        pinnedBy: isPinned ? userId : null
      });
    } catch (err) {
      console.warn('Could not toggle pin in Firestore:', err);
    }
  }
}

/**
 * Vote in an interactive group poll
 */
export async function votePoll(
  teamId: string,
  messageId: string,
  optionId: string,
  userId: string
): Promise<void> {
  if (isFirebaseConfigured() && db) {
    try {
      const msgRef = doc(db, 'chats', teamId, 'messages', messageId);
      const snap = await getDoc(msgRef);
      if (snap.exists()) {
        const data = snap.data();
        if (!data.poll) return;

        const poll = { ...data.poll };
        poll.options = poll.options.map((opt: any) => {
          const hasVoted = (opt.votes || []).includes(userId);
          if (opt.id === optionId) {
            return {
              ...opt,
              votes: hasVoted ? opt.votes.filter((id: string) => id !== userId) : [...(opt.votes || []), userId]
            };
          } else {
            // Remove previous vote if single-vote poll
            return {
              ...opt,
              votes: (opt.votes || []).filter((id: string) => id !== userId)
            };
          }
        });

        poll.totalVotes = poll.options.reduce((sum: number, opt: any) => sum + (opt.votes?.length || 0), 0);

        await updateDoc(msgRef, { poll });
      }
    } catch (err) {
      console.warn('Could not cast poll vote in Firestore:', err);
    }
  }
}

/**
 * Fetches single chat group metadata.
 */
export async function getGroupChat(teamId: string): Promise<ChatGroup | null> {
  if (isFirebaseConfigured() && db) {
    try {
      const snap = await getDoc(doc(db, 'chats', teamId));
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as ChatGroup;
      }
    } catch (err) {
      console.warn('Error fetching group chat:', err);
    }
  }

  return mockStore.getGroupChat(teamId);
}
