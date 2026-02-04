import { useState, useEffect } from 'react';
import { Track } from '@/types/music';

const PLAYLISTS_KEY = 'userPlaylists';

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
  createdAt: number;
}

export const usePlaylists = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const stored = localStorage.getItem(PLAYLISTS_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
  }, [playlists]);

  const createPlaylist = (name: string) => {
    const newPlaylist: Playlist = {
      id: Date.now().toString(),
      name,
      tracks: [],
      createdAt: Date.now(),
    };
    setPlaylists(prev => [...prev, newPlaylist]);
    return newPlaylist.id;
  };

  const addTrackToPlaylist = (playlistId: string, track: Track) => {
    setPlaylists(prev =>
      prev.map(playlist => {
        if (playlist.id === playlistId) {
          const exists = playlist.tracks.some(t => t.id === track.id);
          if (!exists) {
            return { ...playlist, tracks: [...playlist.tracks, track] };
          }
        }
        return playlist;
      })
    );
  };

  const removeTrackFromPlaylist = (playlistId: string, trackId: number) => {
    setPlaylists(prev =>
      prev.map(playlist => {
        if (playlist.id === playlistId) {
          return { ...playlist, tracks: playlist.tracks.filter(t => t.id !== trackId) };
        }
        return playlist;
      })
    );
  };

  const deletePlaylist = (playlistId: string) => {
    setPlaylists(prev => prev.filter(p => p.id !== playlistId));
  };

  const getPlaylist = (playlistId: string) => {
    return playlists.find(p => p.id === playlistId);
  };

  return {
    playlists,
    createPlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    deletePlaylist,
    getPlaylist,
  };
};

