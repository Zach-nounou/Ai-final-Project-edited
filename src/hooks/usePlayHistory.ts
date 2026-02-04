import { useState, useEffect } from 'react';
import { Track } from '@/types/music';

const PLAY_HISTORY_KEY = 'playHistory';

interface PlayHistoryItem {
  track: Track;
  playCount: number;
  lastPlayed: number;
}

export const usePlayHistory = () => {
  const [playHistory, setPlayHistory] = useState<PlayHistoryItem[]>(() => {
    const stored = localStorage.getItem(PLAY_HISTORY_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(PLAY_HISTORY_KEY, JSON.stringify(playHistory));
  }, [playHistory]);

  const recordPlay = (track: Track) => {
    setPlayHistory(prev => {
      const existing = prev.find(item => item.track.id === track.id);
      if (existing) {
        return prev.map(item =>
          item.track.id === track.id
            ? { ...item, playCount: item.playCount + 1, lastPlayed: Date.now() }
            : item
        ).sort((a, b) => b.playCount - a.playCount || b.lastPlayed - a.lastPlayed);
      } else {
        return [
          ...prev,
          { track, playCount: 1, lastPlayed: Date.now() }
        ].sort((a, b) => b.playCount - a.playCount || b.lastPlayed - a.lastPlayed);
      }
    });
  };

  const getMostPlayed = (limit: number = 50): Track[] => {
    return playHistory
      .sort((a, b) => b.playCount - a.playCount || b.lastPlayed - a.lastPlayed)
      .slice(0, limit)
      .map(item => item.track);
  };

  return { recordPlay, getMostPlayed, playHistory };
};

