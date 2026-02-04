import { useState, useRef, useCallback, useEffect } from 'react';
import { Track, PlayerState } from '@/types/music';

export const usePlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playlistRef = useRef<Track[]>([]);
  const currentIndexRef = useRef<number>(-1);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [playerState, setPlayerState] = useState<PlayerState>({
    currentTrack: null,
    isPlaying: false,
    progress: 0,
    duration: 0,
    volume: 0.7,
  });

  // Sync refs with state
  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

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

    const handleEnded = () => {
      // Auto-play next track if available
      const idx = currentIndexRef.current;
      const pl = playlistRef.current;
      if (idx >= 0 && idx < pl.length - 1) {
        const nextTrack = pl[idx + 1];
        if (nextTrack && audioRef.current) {
          audioRef.current.src = nextTrack.preview;
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                setCurrentIndex(idx + 1);
                setPlayerState(prev => ({
                  ...prev,
                  currentTrack: nextTrack,
                  progress: 0,
                  isPlaying: true,
                }));
              })
              .catch(error => {
                console.error('Auto-play next track failed:', error);
                setPlayerState(prev => ({
                  ...prev,
                  isPlaying: false,
                  progress: 0,
                }));
              });
          }
        } else {
          setPlayerState(prev => ({
            ...prev,
            isPlaying: false,
            progress: 0,
          }));
        }
      } else {
        setPlayerState(prev => ({
          ...prev,
          isPlaying: false,
          progress: 0,
        }));
      }
    };

    audio.addEventListener('ended', handleEnded);

    audio.addEventListener('play', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: true }));
    });

    audio.addEventListener('pause', () => {
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
    });

    audio.addEventListener('error', (e) => {
      console.error('Audio error:', e);
      setPlayerState(prev => ({ ...prev, isPlaying: false }));
    });

    audio.addEventListener('loadstart', () => {
      console.log('Audio load started');
    });

    audio.addEventListener('canplay', () => {
      console.log('Audio can play');
    });

    audio.volume = playerState.volume;

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', () => {});
      audio.removeEventListener('pause', () => {});
      audio.removeEventListener('error', () => {});
      audio.removeEventListener('loadstart', () => {});
      audio.removeEventListener('canplay', () => {});
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Sync volume separately
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = playerState.volume;
    }
  }, [playerState.volume]);

  const playTrack = useCallback((track: Track, tracks?: Track[]) => {
    console.log('Playing track:', track.title, 'Preview URL:', track.preview);
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    // If tracks array provided, set it as playlist
    if (tracks && tracks.length > 0) {
      setPlaylist(tracks);
      playlistRef.current = tracks;
      const index = tracks.findIndex(t => t.id === track.id);
      const idx = index >= 0 ? index : 0;
      setCurrentIndex(idx);
      currentIndexRef.current = idx;
    }
    
    if (playerState.currentTrack?.id === track.id) {
      if (playerState.isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
    } else {
      console.log('Setting audio src to:', track.preview);
      audio.src = track.preview;
      const playPromise = audio.play();
      console.log('Play promise:', playPromise);
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log('Playback started successfully');
          })
          .catch(error => {
            console.error('Audio play failed:', error);
            setPlayerState(prev => ({ ...prev, isPlaying: false }));
          });
      }
      const pl = playlistRef.current;
      const index = pl.findIndex(t => t.id === track.id);
      const idx = index >= 0 ? index : currentIndexRef.current;
      setCurrentIndex(idx);
      currentIndexRef.current = idx;
      setPlayerState(prev => ({
        ...prev,
        currentTrack: track,
        progress: 0,
        isPlaying: true,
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

  const setVolume = useCallback((value: number) => {
    if (!audioRef.current) return;
    const clamped = Math.min(1, Math.max(0, value));
    audioRef.current.volume = clamped;
    setPlayerState(prev => ({ ...prev, volume: clamped }));
  }, []);

  const playNext = useCallback(() => {
    const idx = currentIndexRef.current;
    const pl = playlistRef.current;
    if (idx >= 0 && idx < pl.length - 1 && audioRef.current) {
      const nextTrack = pl[idx + 1];
      if (nextTrack) {
        audioRef.current.src = nextTrack.preview;
        audioRef.current.play();
        const newIdx = idx + 1;
        setCurrentIndex(newIdx);
        currentIndexRef.current = newIdx;
        setPlayerState(prev => ({
          ...prev,
          currentTrack: nextTrack,
          progress: 0,
          isPlaying: true,
        }));
      }
    }
  }, []);

  const playPrevious = useCallback(() => {
    const idx = currentIndexRef.current;
    const pl = playlistRef.current;
    if (idx > 0 && audioRef.current) {
      const prevTrack = pl[idx - 1];
      if (prevTrack) {
        audioRef.current.src = prevTrack.preview;
        audioRef.current.play();
        const newIdx = idx - 1;
        setCurrentIndex(newIdx);
        currentIndexRef.current = newIdx;
        setPlayerState(prev => ({
          ...prev,
          currentTrack: prevTrack,
          progress: 0,
          isPlaying: true,
        }));
      }
    } else if (idx === 0 && audioRef.current) {
      // Restart current track
      audioRef.current.currentTime = 0;
    }
  }, []);

  return {
    playerState,
    playTrack,
    togglePlay,
    seek,
    setVolume,
    playNext,
    playPrevious,
  };
};
