export interface Track {
  id: number;
  title: string;
  duration: number;
  preview: string;
  link?: string;
  artist: Artist;
  album: Album;
}

export interface Artist {
  id: number;
  name: string;
  picture: string;
  picture_small: string;
  picture_medium: string;
  picture_big: string;
  picture_xl: string;
}

export interface Album {
  id: number;
  title: string;
  cover: string;
  cover_small: string;
  cover_medium: string;
  cover_big: string;
  cover_xl: string;
}

export interface SearchResult {
  data: Track[];
  total: number;
  next?: string;
}

export interface ChartData {
  tracks: {
    data: Track[];
  };
}

export interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
}
