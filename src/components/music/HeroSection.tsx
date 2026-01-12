import { Play } from 'lucide-react';
import { Track } from '@/types/music';

interface HeroSectionProps {
  featuredTrack: Track | null;
  onPlay: (track: Track) => void;
}

export const HeroSection = ({ featuredTrack, onPlay }: HeroSectionProps) => {
  if (!featuredTrack) return null;

  return (
    <div className="relative h-80 rounded-2xl overflow-hidden mb-8 animate-fade-in">
      <img
        src={featuredTrack.album.cover_xl}
        alt={featuredTrack.album.title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
      
      <div className="absolute bottom-0 left-0 p-8">
        <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-primary/20 text-primary mb-4">
          Featured
        </span>
        <h1 className="text-4xl font-bold text-foreground mb-2">{featuredTrack.title}</h1>
        <p className="text-xl text-muted-foreground mb-6">{featuredTrack.artist.name}</p>
        
        <button
          onClick={() => onPlay(featuredTrack)}
          className="play-button w-14 h-14"
        >
          <Play className="w-6 h-6 text-primary-foreground ml-1" fill="currentColor" />
        </button>
      </div>
    </div>
  );
};
