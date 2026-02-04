import { Play, Pause, Heart, UserPlus } from 'lucide-react';
import { Track } from '@/types/music';
import { formatDuration } from '@/lib/utils';
import { useFavorites } from '@/hooks/useFavorites';
import { useFollowedArtists } from '@/hooks/useFollowedArtists';

interface TrackCardProps {
  track: Track;
  isPlaying: boolean;
  isCurrentTrack: boolean;
  onPlay: (track: Track) => void;
}

export const TrackCard = ({ track, isPlaying, isCurrentTrack, onPlay }: TrackCardProps) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { followArtist, unfollowArtist, isFollowing } = useFollowedArtists();

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(track);
  };

  const handleFollowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFollowing(track.artist.id)) {
      unfollowArtist(track.artist.id);
    } else {
      followArtist(track.artist);
    }
  };

  return (
    <div 
      className={`music-card group ${isCurrentTrack ? 'ring-1 ring-primary/50' : ''}`}
      onClick={() => onPlay(track)}
    >
      <div className="relative aspect-square mb-4 rounded-lg overflow-hidden">
        <img
          src={track.album.cover_medium}
          alt={track.album.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
          <button className="play-button">
            {isCurrentTrack && isPlaying ? (
              <Pause className="w-5 h-5 text-primary-foreground" fill="currentColor" />
            ) : (
              <Play className="w-5 h-5 text-primary-foreground ml-0.5" fill="currentColor" />
            )}
          </button>
          <button
            onClick={handleFollowClick}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            title={isFollowing(track.artist.id) ? 'Unfollow artist' : 'Follow artist'}
          >
            <UserPlus
              className="w-5 h-5 text-primary-foreground"
              fill={isFollowing(track.artist.id) ? 'currentColor' : 'none'}
            />
          </button>
          <button
            onClick={handleLikeClick}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <Heart
              className="w-5 h-5 text-primary-foreground"
              fill={isFavorite(track.id) ? 'currentColor' : 'none'}
            />
          </button>
        </div>
        {isCurrentTrack && isPlaying && (
          <div className="absolute bottom-2 left-2 flex gap-0.5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-1 bg-primary rounded-full animate-pulse"
                style={{
                  height: `${Math.random() * 12 + 8}px`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>
      <h3 className="font-semibold text-foreground truncate mb-1">{track.title}</h3>
      <p className="text-sm text-muted-foreground truncate">{track.artist.name}</p>
      <p className="text-xs text-muted-foreground mt-1">{formatDuration(track.duration)}</p>
    </div>
  );
};
