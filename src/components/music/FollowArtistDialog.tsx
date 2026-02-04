import { useState, useMemo } from 'react';
import { Track } from '@/types/music';
import { useFollowedArtists } from '@/hooks/useFollowedArtists';
import { X, UserPlus, UserCheck } from 'lucide-react';

interface FollowArtistDialogProps {
  isOpen: boolean;
  onClose: () => void;
  allTracks: Track[];
}

export const FollowArtistDialog = ({ isOpen, onClose, allTracks }: FollowArtistDialogProps) => {
  const { followArtist, unfollowArtist, isFollowing } = useFollowedArtists();
  const [searchQuery, setSearchQuery] = useState('');

  const artists = useMemo(() => {
    const artistMap = new Map<number, { artist: Track['artist']; tracks: Track[] }>();
    allTracks.forEach(track => {
      const existing = artistMap.get(track.artist.id);
      if (existing) {
        if (!existing.tracks.some(t => t.id === track.id)) {
          existing.tracks.push(track);
        }
      } else {
        artistMap.set(track.artist.id, {
          artist: track.artist,
          tracks: [track],
        });
      }
    });
    return Array.from(artistMap.values()).sort((a, b) => b.tracks.length - a.tracks.length);
  }, [allTracks]);

  const filteredArtists = useMemo(() => {
    if (!searchQuery) return artists;
    return artists.filter(({ artist }) =>
      artist.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [artists, searchQuery]);

  if (!isOpen) return null;

  const handleToggleFollow = (artist: Track['artist']) => {
    if (isFollowing(artist.id)) {
      unfollowArtist(artist.id);
    } else {
      followArtist(artist);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-lg p-6 w-full max-w-md shadow-xl z-[101] max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-foreground">Follow Artists</h3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search artists..."
            className="w-full px-3 py-2 bg-secondary/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {filteredArtists.length > 0 ? (
            filteredArtists.map(({ artist, tracks }) => (
              <div
                key={artist.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors"
              >
                <img
                  src={artist.picture_medium || artist.picture}
                  alt={artist.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground truncate">{artist.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
                  </p>
                </div>
                <button
                  onClick={() => handleToggleFollow(artist)}
                  className={`p-2 rounded-full transition-colors ${
                    isFollowing(artist.id)
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                      : 'bg-secondary hover:bg-secondary/80 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {isFollowing(artist.id) ? (
                    <UserCheck className="w-4 h-4" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <UserPlus className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">No artists found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Start listening to music to see artists here
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};