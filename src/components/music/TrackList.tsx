import { Play, Pause } from 'lucide-react';
import { Track } from '@/types/music';
import { formatDuration } from '@/lib/utils';

interface TrackListProps {
  tracks: Track[];
  currentTrackId: number | null;
  isPlaying: boolean;
  onPlay: (track: Track) => void;
}

export const TrackList = ({ tracks, currentTrackId, isPlaying, onPlay }: TrackListProps) => {
  return (
    <div className="space-y-1">
      {tracks.map((track, index) => {
        const isCurrentTrack = currentTrackId === track.id;
        
        return (
          <div
            key={track.id}
            className={`flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-all duration-200 cursor-pointer group ${
              isCurrentTrack ? 'bg-secondary/70' : ''
            }`}
            onClick={() => onPlay(track)}
          >
            <div className="w-8 text-center">
              {isCurrentTrack && isPlaying ? (
                <div className="flex justify-center gap-0.5">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-0.5 bg-primary rounded-full animate-pulse"
                      style={{
                        height: `${Math.random() * 10 + 6}px`,
                        animationDelay: `${i * 0.15}s`,
                      }}
                    />
                  ))}
                </div>
              ) : (
                <span className="text-muted-foreground group-hover:hidden">{index + 1}</span>
              )}
              <button className="hidden group-hover:block">
                {isCurrentTrack && isPlaying ? (
                  <Pause className="w-4 h-4 text-primary" fill="currentColor" />
                ) : (
                  <Play className="w-4 h-4 text-foreground" fill="currentColor" />
                )}
              </button>
            </div>
            
            <img
              src={track.album.cover_small}
              alt={track.album.title}
              className="w-10 h-10 rounded object-cover"
            />
            
            <div className="flex-1 min-w-0">
              <h4 className={`font-medium truncate ${isCurrentTrack ? 'text-primary' : 'text-foreground'}`}>
                {track.title}
              </h4>
              <p className="text-sm text-muted-foreground truncate">{track.artist.name}</p>
            </div>
            
            <span className="text-sm text-muted-foreground">{formatDuration(track.duration)}</span>
          </div>
        );
      })}
    </div>
  );
};
