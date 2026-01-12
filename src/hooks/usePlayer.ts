import { useState, useRef, useCallback, useEffect } from 'react';
import { Track, PlayerState } from '@/types/music';

export const usePlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>({
    currentTrack: null,
    isPlaying: false,
    progress: 0,
    duration: 0,
  });

  useEffect(() => {
    audioRef.current = new Audio();
    
    const audio = audioRef.current;
    
    audio.addEventListener('timeupdate', () => {
      setPlayerState(prev => ({
        ...prev,
        progress: audio.currentTime,
        duration: audio.duration || 0,
      }));
    });

    audio.addEventListener('ended', () => {
      setPlayerState(prev => ({
        ...prev,
        isPlaying: false,
        progress: 0,
      }));
    });

    audio.addEventListener('play', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: true }));
    });

    audio.addEventListener('pause', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
    });

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  const playTrack = useCallback((track: Track) => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    if (playerState.currentTrack?.id === track.id) {
      if (playerState.isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
    } else {
      audio.src = track.preview;
      audio.play();
      setPlayerState(prev => ({
        ...prev,
        currentTrack: track,
        progress: 0,
      }));
    }
  }, [playerState.currentTrack?.id, playerState.isPlaying]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current || !playerState.currentTrack) return;
    
    if (playerState.isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  }, [playerState.isPlaying, playerState.currentTrack]);

  const seek = useCallback((time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
  }, []);

  return {
    playerState,
    playTrack,
    togglePlay,
    seek,
  };
};
