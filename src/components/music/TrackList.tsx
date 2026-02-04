import { Play, Pause, Heart, Download, Plus, UserPlus } from 'lucide-react';
import { Track } from '@/types/music';
import { formatDuration } from '@/lib/utils';
import { useFavorites } from '@/hooks/useFavorites';
import { useDownloads } from '@/hooks/useDownloads';
import { useFollowedArtists } from '@/hooks/useFollowedArtists';
import { usePlaylists } from '@/hooks/usePlaylists';
import { AddToPlaylistDialog } from '@/components/music/AddToPlaylistDialog';
import { useState } from 'react';

interface TrackListProps {
  tracks: Track[];
  currentTrackId: number | null;
  isPlaying: boolean;
  onPlay: (track: Track, tracks?: Track[]) => void;
}

export const TrackList = ({ tracks, currentTrackId, isPlaying, onPlay }: TrackListProps) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addDownload, isDownloaded } = useDownloads();
  const { followArtist, unfollowArtist, isFollowing } = useFollowedArtists();
  const [playlistDialogTrack, setPlaylistDialogTrack] = useState<Track | null>(null);

  const handleLikeClick = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    toggleFavorite(track);
  };

  const handleDownloadClick = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    addDownload(track);
  };

  const handleAddToPlaylistClick = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    setPlaylistDialogTrack(track);
  };

  const handleFollowArtistClick = (e: React.MouseEvent, track: Track) => {
    e.stopPropagation();
    if (isFollowing(track.artist.id)) {
      unfollowArtist(track.artist.id);
    } else {
      followArtist(track.artist);
    }
  };

  return (
    <div className="space-y-1">
      {tracks.map((track, index) => {
        const isCurrentTrack = currentTrackId === track.id;
        
        return (
          <div
            key={track.id}
            className={`track-row flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 cursor-pointer group ${
              isCurrentTrack ? 'bg-secondary/70' : ''
            }`}
            onClick={() => onPlay(track, tracks)}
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
              <button 
                className="hidden group-hover:block"
                onClick={() => onPlay(track, tracks)}
              >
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

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => handleDownloadClick(e, track)}
                className="p-2 hover:bg-secondary rounded-full transition-colors"
                title="Download"
              >
                <Download
                  className="w-4 h-4"
                  fill={isDownloaded(track.id) ? 'currentColor' : 'none'}
                  color={isDownloaded(track.id) ? '#10b981' : 'currentColor'}
                />
              </button>
              
              <button
                onClick={(e) => handleAddToPlaylistClick(e, track)}
                className="p-2 hover:bg-secondary rounded-full transition-colors"
                title="Add to playlist"
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                onClick={(e) => handleFollowArtistClick(e, track)}
                className="p-2 hover:bg-secondary rounded-full transition-colors"
                title={isFollowing(track.artist.id) ? 'Unfollow artist' : 'Follow artist'}
              >
                <UserPlus
                  className="w-4 h-4"
                  fill={isFollowing(track.artist.id) ? 'currentColor' : 'none'}
                  color={isFollowing(track.artist.id) ? '#3b82f6' : 'currentColor'}
                />
              </button>

              <button
                onClick={(e) => handleLikeClick(e, track)}
                className="p-2 hover:bg-secondary rounded-full transition-colors"
              >
                <Heart
                  className="w-4 h-4"
                  fill={isFavorite(track.id) ? 'currentColor' : 'none'}
                  stroke={isFavorite(track.id) ? 'currentColor' : 'currentColor'}
                  color={isFavorite(track.id) ? '#ef4444' : 'currentColor'}
                />
              </button>
            </div>
          </div>
        );
      })}
      
      {playlistDialogTrack && (
        <AddToPlaylistDialog
          track={playlistDialogTrack}
          isOpen={true}
          onClose={() => setPlaylistDialogTrack(null)}
        />
      )}
    </div>
  );
};
