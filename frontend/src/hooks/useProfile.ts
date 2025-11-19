import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { getProfile, ProfilePayload } from '../services/api';

interface UseProfileReturn {
  profile: ProfilePayload | null;
  archivists: ProfilePayload['archivists'];
  playerLevel: number;
  playerXp: number;
  recentRuns: ProfilePayload['recent_runs'];
  items: ProfilePayload['items'];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useProfile(): UseProfileReturn {
  const { isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!isAuthenticated) {
      setProfile(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await getProfile();
      setProfile(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    archivists: profile?.archivists || [],
    playerLevel: profile?.player.account_level || 1,
    playerXp: profile?.player.account_xp || 0,
    recentRuns: profile?.recent_runs || [],
    items: profile?.items || [],
    isLoading,
    error,
    refresh: fetchProfile,
  };
}

