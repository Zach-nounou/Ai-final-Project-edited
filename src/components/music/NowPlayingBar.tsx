import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Heart, ExternalLink } from 'lucide-react';
import { PlayerState } from '@/types/music';
import { formatDuration } from '@/lib/utils';
import { useFavorites } from '@/hooks/useFavorites';

interface NowPlayingBarProps {
  playerState: PlayerState;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onSetVolume: (value: number) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export const NowPlayingBar = ({ playerState, onTogglePlay, onSeek, onSetVolume, onNext, onPrevious }: NowPlayingBarProps) => {
  const { currentTrack, isPlaying, progress, duration, volume } = playerState;
  const { isFavorite, toggleFavorite } = useFavorites();

  if (!currentTrack) return null;

  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;
  const volumePercent = Math.round(volume * 100);
  const deezerLink = currentTrack.link || `https://www.deezer.com/track/${currentTrack.id}`;

  return (
    <div className="now-playing-bar">
      <div className="h-full max-w-screen-2xl mx-auto px-4 flex items-center gap-4">
        {/* Track Info */}
        <div className="flex items-center gap-3 w-64 min-w-0">
          <img
            src={currentTrack.album.cover_small}
            alt={currentTrack.album.title}
            className="w-14 h-14 rounded-lg object-cover shadow-lg"
          />
          <div className="min-w-0">
            <h4 className="font-medium text-foreground truncate">{currentTrack.title}</h4>
            <p className="text-sm text-muted-foreground truncate">{currentTrack.artist.name}</p>
          </div>
          <button
            className="ml-2 text-muted-foreground hover:text-primary transition-colors"
            onClick={() => toggleFavorite(currentTrack)}
            aria-label="Toggle favorite"
            title="Like / Unlike"
          >
            <Heart
              className="w-5 h-5"
              fill={isFavorite(currentTrack.id) ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        {/* Controls */}
        <div className="flex-1 flex flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <button 
              onClick={onPrevious}
              className="text-muted-foreground hover:text-foreground transition-colors"
              title="Previous track"
            >
              <SkipBack className="w-5 h-5" fill="currentColor" />
            </button>
            
            <button
              onClick={onTogglePlay}
              className="play-button w-10 h-10"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-primary-foreground" fill="currentColor" />
              ) : (
                <Play className="w-4 h-4 text-primary-foreground ml-0.5" fill="currentColor" />
              )}
            </button>
            
            <button 
              onClick={onNext}
              className="text-muted-foreground hover:text-foreground transition-colors"
              title="Next track"
            >
              <SkipForward className="w-5 h-5" fill="currentColor" />
            </button>
          </div>
          
          <div className="w-full max-w-md flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-10 text-right">
              {formatDuration(Math.floor(progress))}
            </span>
            <div 
              className="progress-bar flex-1 cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                onSeek(percent * duration);
              }}
            >
              <div 
                className="progress-bar-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground w-10">
              {formatDuration(Math.floor(duration))}
            </span>
          </div>
        </div>

        {/* Volume */}
        <div className="w-72 flex items-center justify-end gap-3">
          <button
            className="text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => onSetVolume(volume > 0 ? 0 : 0.7)}
            aria-label={volume > 0 ? 'Mute' : 'Unmute'}
          >
            {volume > 0 ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={volumePercent}
            onChange={(e) => onSetVolume(Number(e.target.value) / 100)}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            className="flex-1 accent-primary h-1"
          />
          <a
            href={deezerLink}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors text-sm"
            title="Listen to full track on Deezer"
          >
            <ExternalLink className="w-4 h-4" />
            Full
          </a>
        </div>
      </div>
    </div>
  );
};
