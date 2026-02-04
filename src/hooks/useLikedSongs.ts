import { useEffect, useState } from 'react';
import { Track } from '@/types/music';

const LIKED_SONGS_KEY = 'likedSongs';

export const useLikedSongs = () => {
  const [likedSongs, setLikedSongs] = useState<Track[]>(() => {
    const stored = localStorage.getItem(LIKED_SONGS_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(LIKED_SONGS_KEY, JSON.stringify(likedSongs));
  }, [likedSongs]);

  const addLikedSong = (track: Track) => {
    setLikedSongs(prev => {
      const exists = prev.some(t => t.id === track.id);
      if (exists) return prev;
      return [track, ...prev];
    });
  };

  const removeLikedSong = (trackId: number) => {
    setLikedSongs(prev => prev.filter(t => t.id !== trackId));
  };

  const toggleLikedSong = (track: Track) => {
    if (likedSongs.some(t => t.id === track.id)) {
      removeLikedSong(track.id);
    } else {
      addLikedSong(track);
    }
  };

  const isLiked = (trackId: number) => {
    return likedSongs.some(t => t.id === trackId);
  };

  return { likedSongs, addLikedSong, removeLikedSong, toggleLikedSong, isLiked };
};
