import { useEffect, useState } from 'react';
import { Track } from '@/types/music';

const STORAGE_KEY = 'favoriteTracks';

export const useFavorites = () => {
  const [favoriteTracks, setFavoriteTracks] = useState<Track[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteTracks));
  }, [favoriteTracks]);

  const toggleFavorite = (track: Track) => {
    setFavoriteTracks(prev => {
      const exists = prev.find(t => t.id === track.id);
      if (exists) {
        return prev.filter(t => t.id !== track.id);
      } else {
        return [track, ...prev];
      }
    });
  };

  const isFavorite = (id: number) => favoriteTracks.some(t => t.id === id);

  return { favoriteTracks, isFavorite, toggleFavorite };
};


