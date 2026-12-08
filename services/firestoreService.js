import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, firebaseConfigured } from '../config/firebase';

const key = (uid, type) => `fittrack:${uid}:${type}`;
const userRef = (uid) => doc(db, 'users', uid);

async function readLocal(uid, type, fallback) {
  const value = await AsyncStorage.getItem(key(uid, type));
  return value ? JSON.parse(value) : fallback;
}

async function writeLocal(uid, type, value) {
  await AsyncStorage.setItem(key(uid, type), JSON.stringify(value));
}

export async function getProfile(uid) {
  if (!firebaseConfigured) return readLocal(uid, 'profile', null);
  const snapshot = await getDoc(userRef(uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export function subscribeToProfile(uid, onValue, onError) {
  return onSnapshot(userRef(uid), (snapshot) => {
    onValue(snapshot.exists() ? snapshot.data() : null);
  }, onError);
}

export async function saveProfile(uid, profile) {
  const updated = { ...profile, updatedAt: new Date().toISOString() };
  if (!firebaseConfigured) return writeLocal(uid, 'profile', updated);
  await setDoc(userRef(uid), { ...updated, updatedAt: serverTimestamp() }, { merge: true });
}

export async function getActivities(uid) {
  if (!firebaseConfigured) return readLocal(uid, 'activities', []);
  const snapshot = await getDocs(collection(db, 'users', uid, 'activities'));
  return snapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

export function subscribeToActivities(uid, onValue, onError) {
  return onSnapshot(collection(db, 'users', uid, 'activities'), (snapshot) => {
    const activities = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    onValue(activities);
  }, onError);
}

export async function saveActivity(uid, activity) {
  if (!firebaseConfigured) {
    const activities = await getActivities(uid);
    const saved = { ...activity, id: `${Date.now()}`, createdAt: new Date().toISOString() };
    await writeLocal(uid, 'activities', [saved, ...activities]);
    return saved;
  }
  const ref = doc(collection(db, 'users', uid, 'activities'));
  const saved = { ...activity, createdAt: serverTimestamp() };
  await setDoc(ref, saved);
  return { ...activity, id: ref.id };
}

export async function updateActivity(uid, activityId, changes) {
  if (!firebaseConfigured) {
    const activities = await getActivities(uid);
    await writeLocal(
      uid,
      'activities',
      activities.map((item) => (item.id === activityId ? { ...item, ...changes } : item)),
    );
    return;
  }
  await updateDoc(doc(db, 'users', uid, 'activities', activityId), changes);
}

export async function deleteActivity(uid, activityId) {
  if (!firebaseConfigured) {
    const activities = await getActivities(uid);
    await writeLocal(uid, 'activities', activities.filter((item) => item.id !== activityId));
    return;
  }
  await deleteDoc(doc(db, 'users', uid, 'activities', activityId));
}

export async function getAchievements(uid) {
  if (!firebaseConfigured) return readLocal(uid, 'achievements', []);
  const snapshot = await getDocs(collection(db, 'users', uid, 'achievements'));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export function subscribeToAchievements(uid, onValue, onError) {
  return onSnapshot(collection(db, 'users', uid, 'achievements'), (snapshot) => {
    onValue(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
  }, onError);
}

export async function grantAchievement(uid, badge) {
  if (!firebaseConfigured) {
    const existing = await getAchievements(uid);
    if (existing.some((item) => item.id === badge.id)) return false;
    await writeLocal(uid, 'achievements', [
      ...existing,
      { ...badge, earnedAt: new Date().toISOString() },
    ]);
    return true;
  }

  const ref = doc(db, 'users', uid, 'achievements', badge.id);
  return runTransaction(db, async (transaction) => {
    const existing = await transaction.get(ref);
    if (existing.exists()) return false;
    transaction.set(ref, { name: badge.name, description: badge.description, earnedAt: serverTimestamp() });
    return true;
  });
}
