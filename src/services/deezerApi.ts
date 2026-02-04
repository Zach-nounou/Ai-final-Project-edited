import { SearchResult, ChartData, Track, Artist, Album } from '@/types/music';

const CORS_PROXY = 'https://corsproxy.io/?';
const BASE_URL = 'https://api.deezer.com';

const fetchWithProxy = async (endpoint: string) => {
  try {
    // Try direct first
    const directResponse = await fetch(`${BASE_URL}${endpoint}`);
    if (directResponse.ok) {
      return directResponse.json();
    }
  } catch (error) {
    console.log('Direct fetch failed, trying proxy:', error);
  }
  
  // Fallback to proxy
  const response = await fetch(`${CORS_PROXY}${encodeURIComponent(`${BASE_URL}${endpoint}`)}`);
  if (!response.ok) {
    throw new Error('Failed to fetch from Deezer API');
  }
  return response.json();
};

export const searchTracks = async (query: string): Promise<SearchResult> => {
  return fetchWithProxy(`/search?q=${encodeURIComponent(query)}&limit=20`);
};

export const getChartTracks = async (): Promise<Track[]> => {
  const data: ChartData = await fetchWithProxy('/chart');
  return data.tracks.data;
};

export const getArtist = async (id: number): Promise<Artist> => {
  return fetchWithProxy(`/artist/${id}`);
};

export const getArtistTopTracks = async (id: number): Promise<{ data: Track[] }> => {
  return fetchWithProxy(`/artist/${id}/top?limit=10`);
};

export const getAlbum = async (id: number): Promise<Album & { tracks: { data: Track[] } }> => {
  return fetchWithProxy(`/album/${id}`);
};

export const getTrack = async (id: number): Promise<Track> => {
  return fetchWithProxy(`/track/${id}`);
};
