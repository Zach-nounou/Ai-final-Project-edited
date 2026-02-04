import { useState, useMemo } from 'react';
import { Track } from '@/types/music';
import { useFavorites } from '@/hooks/useFavorites';
import { useDownloads } from '@/hooks/useDownloads';
import { usePlayHistory } from '@/hooks/usePlayHistory';
import { useFollowedArtists } from '@/hooks/useFollowedArtists';
import { TrackList } from '@/components/music/TrackList';
import { TrackCard } from '@/components/music/TrackCard';
import { CreatePlaylistDialog } from '@/components/music/CreatePlaylistDialog';
import { FollowArtistDialog } from '@/components/music/FollowArtistDialog';
import { Music, Heart, Download, User, Disc, Save, Clock, Plus, UserPlus } from 'lucide-react';

interface LibraryProps {
  playerState: {
    currentTrack: Track | null;
    isPlaying: boolean;
  };
  onPlay: (track: Track, tracks?: Track[]) => void;
  initialSection?: 'favorites' | 'downloads' | 'artists' | 'albums' | 'saved' | 'recentlyPlayed';
}

export const Library = ({ playerState, onPlay, initialSection = 'favorites' }: LibraryProps) => {
  const [activeSection, setActiveSection] = useState<'favorites' | 'downloads' | 'artists' | 'albums' | 'saved' | 'recentlyPlayed'>(initialSection);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [showFollowArtist, setShowFollowArtist] = useState(false);
  const { favoriteTracks } = useFavorites();
  const { downloads } = useDownloads();
  const { playHistory } = usePlayHistory();
  const { followedArtists } = useFollowedArtists();

  // Get unique artists from all tracks
  const allTracks = useMemo(() => {
    const tracks = new Map<number, Track>();
    favoriteTracks.forEach(t => tracks.set(t.id, t));
    downloads.forEach(t => tracks.set(t.id, t));
    // playHistory is an array of PlayHistoryItem objects
    if (Array.isArray(playHistory)) {
      playHistory.forEach(item => {
        if (item && item.track) {
          tracks.set(item.track.id, item.track);
        }
      });
    }
    return Array.from(tracks.values());
  }, [favoriteTracks, downloads, playHistory]);

  const artists = useMemo(() => {
    const artistMap = new Map<number, { artist: Track['artist']; tracks: Track[]; isFollowed: boolean }>();
    
    // Add artists from tracks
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
          isFollowed: followedArtists.some(a => a.id === track.artist.id),
        });
      }
    });

    // Add followed artists that might not have tracks yet
    followedArtists.forEach(artist => {
      if (!artistMap.has(artist.id)) {
        artistMap.set(artist.id, {
          artist,
          tracks: [],
          isFollowed: true,
        });
      }
    });

    return Array.from(artistMap.values()).sort((a, b) => {
      // Sort followed artists first, then by track count
      if (a.isFollowed && !b.isFollowed) return -1;
      if (!a.isFollowed && b.isFollowed) return 1;
      return b.tracks.length - a.tracks.length;
    });
  }, [allTracks, followedArtists]);

  const albums = useMemo(() => {
    const albumMap = new Map<number, { album: Track['album']; tracks: Track[] }>();
    allTracks.forEach(track => {
      const existing = albumMap.get(track.album.id);
      if (existing) {
        if (!existing.tracks.some(t => t.id === track.id)) {
          existing.tracks.push(track);
        }
      } else {
        albumMap.set(track.album.id, {
          album: track.album,
          tracks: [track],
        });
      }
    });
    return Array.from(albumMap.values()).sort((a, b) => b.tracks.length - a.tracks.length);
  }, [allTracks]);

  const savedSongs = useMemo(() => {
    // Combine favorites and downloads as "saved songs"
    const saved = new Map<number, Track>();
    favoriteTracks.forEach(t => saved.set(t.id, t));
    downloads.forEach(t => saved.set(t.id, t));
    return Array.from(saved.values());
  }, [favoriteTracks, downloads]);

  const recentlyPlayed = useMemo(() => {
    return playHistory
      .sort((a, b) => b.lastPlayed - a.lastPlayed)
      .slice(0, 50) // Limit to 50 most recent
      .map(item => item.track);
  }, [playHistory]);

  const sections = [
    { id: 'favorites' as const, label: 'Favorites', icon: Heart, count: favoriteTracks.length },
    { id: 'downloads' as const, label: 'Downloads', icon: Download, count: downloads.length },
    { id: 'artists' as const, label: 'Artists', icon: User, count: artists.length },
    { id: 'albums' as const, label: 'Albums', icon: Disc, count: albums.length },
    { id: 'saved' as const, label: 'Saved Songs', icon: Save, count: savedSongs.length },
    { id: 'recentlyPlayed' as const, label: 'Recently Played', icon: Clock, count: recentlyPlayed.length },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Your Library</h1>
        <p className="text-muted-foreground">Manage your music collection</p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <button
          onClick={() => setShowCreatePlaylist(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Playlist</span>
        </button>

        <button
          onClick={() => setShowFollowArtist(true)}
          className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Follow Artists</span>
        </button>

        <button
          onClick={() => setActiveSection('downloads')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeSection === 'downloads'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary/50 text-foreground hover:bg-secondary'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Downloads ({downloads.length})</span>
        </button>

        <button
          onClick={() => setActiveSection('favorites')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeSection === 'favorites'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary/50 text-foreground hover:bg-secondary'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Favorites ({favoriteTracks.length})</span>
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-2">
        {sections.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
              activeSection === id
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary/50 text-foreground hover:bg-secondary'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
            <span className="text-xs opacity-75">({count})</span>
          </button>
        ))}
      </div>

      {/* Section Content */}
      <div>
        {activeSection === 'favorites' && (
          <div>
            {favoriteTracks.length > 0 ? (
              <TrackList
                tracks={favoriteTracks}
                currentTrackId={playerState.currentTrack?.id || null}
                isPlaying={playerState.isPlaying}
                onPlay={(track) => onPlay(track, favoriteTracks)}
              />
            ) : (
              <div className="text-center py-16">
                <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg">No favorite songs yet</p>
                <p className="text-muted-foreground text-sm mt-2">Like songs to see them here</p>
              </div>
            )}
          </div>
        )}

        {activeSection === 'downloads' && (
          <div>
            {downloads.length > 0 ? (
              <TrackList
                tracks={downloads}
                currentTrackId={playerState.currentTrack?.id || null}
                isPlaying={playerState.isPlaying}
                onPlay={(track) => onPlay(track, downloads)}
              />
            ) : (
              <div className="text-center py-16">
                <Download className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg">No downloaded songs yet</p>
                <p className="text-muted-foreground text-sm mt-2">Download songs to listen offline</p>
              </div>
            )}
          </div>
        )}

        {activeSection === 'artists' && (
          <div>
            {artists.length > 0 ? (
              <div className="space-y-6">
                {artists.map(({ artist, tracks, isFollowed }) => (
                  <div key={artist.id} className="bg-card/50 rounded-lg p-4">
                    <div className="flex items-center gap-4 mb-4">
                      <img
                        src={artist.picture_medium || artist.picture}
                        alt={artist.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-bold text-foreground">{artist.name}</h3>
                          {isFollowed && (
                            <span className="px-2 py-1 text-xs bg-primary/20 text-primary rounded-full">
                              Following
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
                        </p>
                      </div>
                    </div>
                    <TrackList
                      tracks={tracks}
                      currentTrackId={playerState.currentTrack?.id || null}
                      isPlaying={playerState.isPlaying}
                      onPlay={(track) => onPlay(track, tracks)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <User className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg">No artists yet</p>
                <p className="text-muted-foreground text-sm mt-2">Start adding music to see artists</p>
              </div>
            )}
          </div>
        )}

        {activeSection === 'albums' && (
          <div>
            {albums.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {albums.map(({ album, tracks }) => (
                  <div key={album.id} className="bg-card/50 rounded-lg p-4">
                    <img
                      src={album.cover_medium}
                      alt={album.title}
                      className="w-full aspect-square rounded-lg mb-3 object-cover"
                    />
                    <h3 className="font-semibold text-foreground truncate mb-1">{album.title}</h3>
                    <p className="text-sm text-muted-foreground truncate mb-2">
                      {tracks[0]?.artist.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {tracks.length} {tracks.length === 1 ? 'song' : 'songs'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Disc className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg">No albums yet</p>
                <p className="text-muted-foreground text-sm mt-2">Start adding music to see albums</p>
              </div>
            )}
          </div>
        )}

        {activeSection === 'saved' && (
          <div>
            {savedSongs.length > 0 ? (
              <TrackList
                tracks={savedSongs}
                currentTrackId={playerState.currentTrack?.id || null}
                isPlaying={playerState.isPlaying}
                onPlay={(track) => onPlay(track, savedSongs)}
              />
            ) : (
              <div className="text-center py-16">
                <Save className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg">No saved songs yet</p>
                <p className="text-muted-foreground text-sm mt-2">Like or download songs to save them</p>
              </div>
            )}
          </div>
        )}

        {activeSection === 'recentlyPlayed' && (
          <div>
            {recentlyPlayed.length > 0 ? (
              <TrackList
                tracks={recentlyPlayed}
                currentTrackId={playerState.currentTrack?.id || null}
                isPlaying={playerState.isPlaying}
                onPlay={(track) => onPlay(track, recentlyPlayed)}
              />
            ) : (
              <div className="text-center py-16">
                <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg">No recently played songs yet</p>
                <p className="text-muted-foreground text-sm mt-2">Play some music to see your history</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <CreatePlaylistDialog
        isOpen={showCreatePlaylist}
        onClose={() => setShowCreatePlaylist(false)}
      />

      <FollowArtistDialog
        isOpen={showFollowArtist}
        onClose={() => setShowFollowArtist(false)}
        allTracks={allTracks}
      />
    </div>
  );
};

