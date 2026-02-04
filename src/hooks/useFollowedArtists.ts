import { useState, useEffect } from 'react';
import { Track } from '@/types/music';

const FOLLOWED_ARTISTS_KEY = 'followedArtists';

export const useFollowedArtists = () => {
  const [followedArtists, setFollowedArtists] = useState<Track['artist'][]>(() => {
    const stored = localStorage.getItem(FOLLOWED_ARTISTS_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FOLLOWED_ARTISTS_KEY, JSON.stringify(followedArtists));
  }, [followedArtists]);

  const followArtist = (artist: Track['artist']) => {
    setFollowedArtists(prev => {
      const exists = prev.some(a => a.id === artist.id);
      if (!exists) {
        return [...prev, artist];
      }
      return prev;
    });
  };

  const unfollowArtist = (artistId: number) => {
    setFollowedArtists(prev => prev.filter(a => a.id !== artistId));
  };

  const isFollowing = (artistId: number) => {
    return followedArtists.some(a => a.id === artistId);
  };

  return { followedArtists, followArtist, unfollowArtist, isFollowing };
};