import { useState, useEffect } from 'react';
import { Track } from '@/types/music';

const DOWNLOADS_KEY = 'downloadedTracks';

export const useDownloads = () => {
  const [downloads, setDownloads] = useState<Track[]>(() => {
    const stored = localStorage.getItem(DOWNLOADS_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(downloads));
  }, [downloads]);

  const addDownload = (track: Track) => {
    setDownloads(prev => {
      const exists = prev.some(t => t.id === track.id);
      if (!exists) {
        return [track, ...prev];
      }
      return prev;
    });
  };

  const removeDownload = (trackId: number) => {
    setDownloads(prev => prev.filter(t => t.id !== trackId));
  };

  const isDownloaded = (trackId: number) => {
    return downloads.some(t => t.id === trackId);
  };

  return { downloads, addDownload, removeDownload, isDownloaded };
};

