import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  deleteActivity,
  getAchievements,
  getActivities,
  getProfile,
  grantAchievement,
  saveActivity,
  saveProfile,
  subscribeToAchievements,
  subscribeToActivities,
  subscribeToProfile,
  updateActivity,
} from '../services/firestoreService';
import { eligibleBadges } from '../constants/badges';
import { firebaseConfigured } from '../config/firebase';

export function useFitTrack() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [activities, setActivities] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError('');
    try {
      const [nextProfile, nextActivities, nextAchievements] = await Promise.all([
        getProfile(user.uid),
        getActivities(user.uid),
        getAchievements(user.uid),
      ]);
      setProfile(nextProfile);
      setActivities(nextActivities);
      setAchievements(nextAchievements);
    } catch (loadError) {
      setError(loadError.message || 'FitTrack verileri yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    setProfile(null);
    setActivities([]);
    setAchievements([]);
    if (!user?.uid) {
      setLoading(false);
      return undefined;
    }

    if (!firebaseConfigured) {
      refresh();
      return undefined;
    }

    setLoading(true);
    setError('');
    const initialSnapshots = new Set();
    const markReady = (name) => {
      initialSnapshots.add(name);
      if (initialSnapshots.size === 3) setLoading(false);
    };
    const handleError = (loadError) => {
      setError(loadError.message || 'FitTrack verileri yüklenemedi.');
      setLoading(false);
    };
    const subscriptions = [
      subscribeToProfile(user.uid, (value) => {
        setProfile(value);
        markReady('profile');
      }, handleError),
      subscribeToActivities(user.uid, (value) => {
        setActivities(value);
        markReady('activities');
      }, handleError),
      subscribeToAchievements(user.uid, (value) => {
        setAchievements(value);
        markReady('achievements');
      }, handleError),
    ];
    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [user?.uid, refresh]);

  const persistProfile = useCallback(
    async (nextProfile) => {
      await saveProfile(user.uid, nextProfile);
      setProfile(nextProfile);
    },
    [user?.uid],
  );

  const persistActivity = useCallback(
    async (activity) => {
      const saved = await saveActivity(user.uid, activity);
      const nextActivities = [saved, ...activities];
      setActivities(nextActivities);
      const earned = eligibleBadges(nextActivities);
      const knownIds = new Set(achievements.map((item) => item.id));
      const newBadges = [];
      const achievementErrors = [];
      for (const badge of earned) {
        if (knownIds.has(badge.id)) continue;
        try {
          if (await grantAchievement(user.uid, badge)) newBadges.push(badge);
        } catch (achievementError) {
          achievementErrors.push(achievementError);
        }
      }
      if (newBadges.length && !firebaseConfigured) {
        setAchievements((current) => [...current, ...newBadges]);
      }
      return { newBadges, achievementErrors };
    },
    [user?.uid, activities, achievements],
  );

  const removeActivity = useCallback(
    async (activityId) => {
      await deleteActivity(user.uid, activityId);
      setActivities((current) => current.filter((item) => item.id !== activityId));
    },
    [user?.uid],
  );

  const editActivity = useCallback(
    async (activityId, changes) => {
      await updateActivity(user.uid, activityId, changes);
      setActivities((current) =>
        current.map((item) => (item.id === activityId ? { ...item, ...changes } : item)),
      );
    },
    [user?.uid],
  );

  return {
    profile,
    activities,
    achievements,
    loading,
    error,
    refresh,
    persistProfile,
    persistActivity,
    removeActivity,
    editActivity,
  };
}
