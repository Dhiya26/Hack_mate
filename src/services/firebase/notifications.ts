import {
  collection,
  doc,
  getDocs,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { mockStore } from '../mockStore';
import { InAppNotification } from '../../types';
import { subscribeToUserNotifications as subscribeToRTDBNotifications } from './rtdbInvitations';

export function subscribeToNotifications(
  userId: string,
  onUpdate: (notifications: InAppNotification[]) => void
) {
  let unsubFirestore = () => {};
  let unsubMock = () => {};
  let unsubRTDB = () => {};

  let firestoreNotifs: InAppNotification[] = [];
  let mockNotifs: InAppNotification[] = mockStore.getNotifications(userId);
  let rtdbNotifs: InAppNotification[] = [];

  const emitCombined = () => {
    const seen = new Set<string>();
    const combined: InAppNotification[] = [];
    for (const n of [...rtdbNotifs, ...firestoreNotifs, ...mockNotifs]) {
      if (n.id && !seen.has(n.id)) {
        seen.add(n.id);
        combined.push(n);
      }
    }
    combined.sort((a, b) => {
      const timeA = typeof a.createdAt === 'number' ? a.createdAt : new Date(a.createdAt || 0).getTime();
      const timeB = typeof b.createdAt === 'number' ? b.createdAt : new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    });
    onUpdate(combined);
  };

  // 1. Subscribe to RTDB notifications
  unsubRTDB = subscribeToRTDBNotifications(userId, (rNotifs) => {
    rtdbNotifs = rNotifs.map(rn => ({
      id: rn.id,
      type: rn.type as any,
      title: rn.title,
      message: rn.message,
      actorId: rn.senderId,
      actorName: rn.senderName,
      recipientId: rn.receiverId || userId,
      relatedEntityType: 'invitation',
      relatedEntityId: rn.teamId || '',
      invitationId: rn.invitationId,
      senderId: rn.senderId,
      senderName: rn.senderName,
      teamId: rn.teamId,
      teamName: rn.teamName,
      invitationMessage: rn.invitationMessage,
      status: rn.status,
      isRead: rn.read,
      createdAt: rn.timestamp || Date.now()
    } as any));
    emitCombined();
  });

  // 2. Immediate dispatch of mock notifications
  unsubMock = mockStore.subscribeToNotifications(userId, (mNotifs) => {
    mockNotifs = mNotifs;
    emitCombined();
  });

  // 3. Firestore notifications
  if (isFirebaseConfigured() && db) {
    try {
      const notifsRef = collection(db, 'users', userId, 'notifications');
      const q = query(notifsRef, orderBy('createdAt', 'desc'));

      unsubFirestore = onSnapshot(q, (snapshot) => {
        firestoreNotifs = snapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        } as InAppNotification));
        emitCombined();
      }, (err) => {
        console.warn('Notifications onSnapshot warning:', err);
      });
    } catch (e) {
      console.warn('Failed to subscribe to firestore notifications:', e);
    }
  }

  return () => {
    unsubRTDB();
    unsubFirestore();
    unsubMock();
  };
}

export async function markNotificationAsRead(userId: string, notificationId: string) {
  if (isFirebaseConfigured() && db) {
    try {
      const notifRef = doc(db, 'users', userId, 'notifications', notificationId);
      await updateDoc(notifRef, { isRead: true });
    } catch {}
  }

  mockStore.markNotificationRead(notificationId);
}

export async function markAllNotificationsAsRead(userId: string) {
  if (isFirebaseConfigured() && db) {
    try {
      const notifsRef = collection(db, 'users', userId, 'notifications');
      const snap = await getDocs(notifsRef);
      for (const d of snap.docs) {
        if (!d.data().isRead) {
          await updateDoc(d.ref, { isRead: true });
        }
      }
    } catch {}
  }

  mockStore.markAllNotificationsRead();
}
