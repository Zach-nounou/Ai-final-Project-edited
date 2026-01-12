import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { PlayerState } from '@/types/music';
import { formatDuration } from '@/lib/utils';

interface NowPlayingBarProps {
  playerState: PlayerState;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
}

export const NowPlayingBar = ({ playerState, onTogglePlay, onSeek }: NowPlayingBarProps) => {
  const { currentTrack, isPlaying, progress, duration } = playerState;

  if (!currentTrack) return null;

  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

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
        </div>

        {/* Controls */}
        <div className="flex-1 flex flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <button className="text-muted-foreground hover:text-foreground transition-colors">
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
            
            <button className="text-muted-foreground hover:text-foreground transition-colors">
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
        <div className="w-64 flex justify-end items-center gap-2">
          <Volume2 className="w-5 h-5 text-muted-foreground" />
          <div className="progress-bar w-24">
            <div className="progress-bar-fill" style={{ width: '70%' }} />
          </div>
        </div>
      </div>
    </div>
  );
};
