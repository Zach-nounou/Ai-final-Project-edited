import { Track } from '@/types/music';
import { useFavorites } from '@/hooks/useFavorites';
import { usePlayer } from '@/hooks/usePlayer';
import { TrackList } from '@/components/music/TrackList';

interface LikedSongsPageProps {
  onClose?: () => void;
}

export const LikedSongsPage = ({ onClose }: LikedSongsPageProps) => {
  const { favoriteTracks } = useFavorites();
  const { playerState, playTrack } = usePlayer();

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Liked Songs</h1>
          <p className="text-muted-foreground">
            {favoriteTracks.length} {favoriteTracks.length === 1 ? 'song' : 'songs'}
          </p>
        </div>
      </div>

      {favoriteTracks.length > 0 ? (
        <TrackList
          tracks={favoriteTracks}
          currentTrackId={playerState.currentTrack?.id || null}
          isPlaying={playerState.isPlaying}
          onPlay={(track) => playTrack(track, favoriteTracks)}
        />
      ) : (
        <div className="text-center py-16">
          <p className="text-muted-foreground text-lg">
            You haven't liked any songs yet.
          </p>
          <p className="text-muted-foreground text-sm mt-2">
            Heart your favorite tracks to see them here.
          </p>
        </div>
      )}
    </div>
  );
};
