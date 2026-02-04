import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Track } from '@/types/music';
import { searchTracks, getChartTracks } from '@/services/deezerApi';
import { usePlayer } from '@/hooks/usePlayer';
import { useFavorites } from '@/hooks/useFavorites';
import { Sidebar } from '@/components/music/Sidebar';
import { SearchBar } from '@/components/music/SearchBar';
import { TrackCard } from '@/components/music/TrackCard';
import { TrackList } from '@/components/music/TrackList';
import { NowPlayingBar } from '@/components/music/NowPlayingBar';
import { HeroSection } from '@/components/music/HeroSection';
import { LoadingSpinner } from '@/components/music/LoadingSpinner';
import { Library } from '@/pages/Library';
import { useDebounce } from '@/hooks/useDebounce';

const Index = () => {
  const [activeView, setActiveView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);
  
  const { playerState, playTrack, togglePlay, seek, setVolume, playNext, playPrevious } = usePlayer();
  const { favoriteTracks } = useFavorites();

  const { data: chartTracks, isLoading: isLoadingChart } = useQuery({
    queryKey: ['chartTracks'],
    queryFn: getChartTracks,
    staleTime: 5 * 60 * 1000,
  });

  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['search', debouncedSearch],
    queryFn: () => searchTracks(debouncedSearch),
    enabled: debouncedSearch.length > 2,
    staleTime: 2 * 60 * 1000,
  });

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (value) {
      setActiveView('search');
    }
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setActiveView('home');
  }, []);

  const featuredTrack = chartTracks?.[0] || null;
  const trendingTracks = chartTracks?.slice(1, 9) || [];
  const topTracks = chartTracks?.slice(0, 10) || [];

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />
      
      <main className="ml-64 pb-24">
        <div className="p-8">
          <div className="mb-8">
            <SearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              onClear={handleClearSearch}
            />
          </div>

          {activeView === 'library' ? (
            <Library playerState={playerState} onPlay={playTrack} />
          ) : activeView === 'search' && debouncedSearch.length > 2 ? (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-foreground mb-6">
                Search Results for "{debouncedSearch}"
              </h2>
              
              {isSearching ? (
                <LoadingSpinner />
              ) : searchResults?.data.length ? (
                <TrackList
                  tracks={searchResults.data}
                  currentTrackId={playerState.currentTrack?.id || null}
                  isPlaying={playerState.isPlaying}
                  onPlay={(track) => playTrack(track, searchResults.data)}
                />
              ) : (
                <p className="text-muted-foreground text-center py-10">
                  No results found. Try a different search term.
                </p>
              )}
            </div>
          ) : (
            <>
              {isLoadingChart ? (
                <LoadingSpinner />
              ) : (
                <>
                  <HeroSection featuredTrack={featuredTrack} onPlay={playTrack} />

                  <section className="mb-10 animate-slide-up">
                    <h2 className="text-2xl font-bold text-foreground mb-6">Trending Now</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {trendingTracks.map((track) => (
                        <TrackCard
                          key={track.id}
                          track={track}
                          isPlaying={playerState.isPlaying}
                          isCurrentTrack={playerState.currentTrack?.id === track.id}
                          onPlay={playTrack}
                        />
                      ))}
                    </div>
                  </section>

                  <section className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    <h2 className="text-2xl font-bold text-foreground mb-6">Top 10 Tracks</h2>
                    <TrackList
                      tracks={topTracks}
                      currentTrackId={playerState.currentTrack?.id || null}
                      isPlaying={playerState.isPlaying}
                      onPlay={(track) => playTrack(track, topTracks)}
                    />
                  </section>
                </>
              )}
            </>
          )}
        </div>
      </main>

      <NowPlayingBar
        playerState={playerState}
        onTogglePlay={togglePlay}
        onSeek={seek}
        onSetVolume={setVolume}
        onNext={playNext}
        onPrevious={playPrevious}
      />
    </div>
  );
};

export default Index;
