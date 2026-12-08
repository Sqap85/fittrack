import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, firebaseConfigured } from '../config/firebase';
import { getProfile, saveProfile } from '../services/firestoreService';
import { cancelDailyReminder, scheduleDailyReminder } from '../services/notificationService';

const AuthContext = createContext(null);
const SESSION_KEY = 'fittrack:demo-session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (firebaseConfigured) {
      return onAuthStateChanged(
        auth,
        (currentUser) => {
          setUser(currentUser);
          setLoading(false);
        },
        (error) => {
          console.error('Oturum durumu alınamadı:', error);
          setLoading(false);
        },
      );
    }

    let active = true;
    AsyncStorage.getItem(SESSION_KEY)
      .then((value) => {
        if (active && value) setUser(JSON.parse(value));
      })
      .catch((error) => console.error('Yerel oturum yüklenemedi:', error))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user?.uid) return undefined;
    let active = true;

    async function syncReminder() {
      try {
        const profile = await getProfile(user.uid);
        if (!active) return;
        if (profile?.reminderEnabled) {
          const scheduled = await scheduleDailyReminder(
            Number(profile.reminderHour ?? 18),
            Number(profile.reminderMinute ?? 0),
          );
          if (!scheduled && active) {
            console.warn('Günlük hatırlatıcı kurulamadı: bildirim izni verilmemiş.');
          }
        } else {
          await cancelDailyReminder();
        }
      } catch (error) {
        if (active) console.error('Günlük hatırlatıcı eşitlenemedi:', error);
      }
    }

    syncReminder();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  async function register(name, email, password) {
    const cleanEmail = email.trim().toLowerCase();
    let createdUser;
    if (firebaseConfigured) {
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      createdUser = credential.user;
      await updateProfile(createdUser, { displayName: name.trim() });
    } else {
      createdUser = {
        uid: `demo-${encodeURIComponent(cleanEmail)}`,
        email: cleanEmail,
        displayName: name.trim(),
      };
      setUser(createdUser);
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(createdUser));
    }
    await saveProfile(createdUser.uid, {
      name: name.trim(),
      email: cleanEmail,
      dailyGoal: 8000,
      reminderEnabled: false,
      reminderHour: 18,
      reminderMinute: 0,
    });
    return createdUser;
  }

  async function signIn(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    if (firebaseConfigured) {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      return credential.user;
    }
    if (password.length < 6) throw new Error('Şifre en az 6 karakter olmalıdır.');
    const localUser = {
      uid: `demo-${encodeURIComponent(cleanEmail)}`,
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0],
    };
    setUser(localUser);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(localUser));
    return localUser;
  }

  async function resetPassword(email) {
    if (!firebaseConfigured) {
      throw new Error('Şifre sıfırlama için önce Firebase yapılandırmasını tamamlayın.');
    }
    await sendPasswordResetEmail(auth, email.trim());
  }

  async function logOut() {
    if (firebaseConfigured) await signOut(auth);
    else {
      await AsyncStorage.removeItem(SESSION_KEY);
      setUser(null);
    }
    try {
      await cancelDailyReminder();
    } catch (error) {
      console.error('Çıkış sırasında günlük hatırlatıcı iptal edilemedi:', error);
    }
  }

  const value = useMemo(
    () => ({ user, loading, register, signIn, resetPassword, logOut }),
    [user, loading],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth, AuthProvider içinde kullanılmalıdır.');
  return context;
}
