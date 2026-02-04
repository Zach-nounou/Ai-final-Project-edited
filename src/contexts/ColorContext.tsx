import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ColorContextType {
  favoriteColor: string;
  setFavoriteColor: (color: string) => void;
  getColorHSL: () => string;
  getGradient: () => string;
}

const ColorContext = createContext<ColorContextType | undefined>(undefined);

// Default pink color (330 85% 60%)
const DEFAULT_COLOR = '330 85% 60%';

// Preset colors
export const PRESET_COLORS = [
  { name: 'Pink', value: '330 85% 60%' },
  { name: 'Green', value: '142 76% 50%' },
  { name: 'Blue', value: '217 91% 60%' },
  { name: 'Purple', value: '280 80% 55%' },
  { name: 'Orange', value: '25 95% 53%' },
  { name: 'Red', value: '0 84% 60%' },
  { name: 'Cyan', value: '188 94% 48%' },
  { name: 'Yellow', value: '48 96% 53%' },
];

export const ColorProvider = ({ children }: { children: ReactNode }) => {
  const [favoriteColor, setFavoriteColorState] = useState<string>(() => {
    // Load from localStorage or use default
    const saved = localStorage.getItem('favoriteColor');
    return saved || DEFAULT_COLOR;
  });

  useEffect(() => {
    // Save to localStorage whenever color changes
    localStorage.setItem('favoriteColor', favoriteColor);
    
    // Update CSS variables
    document.documentElement.style.setProperty('--primary', favoriteColor);
    document.documentElement.style.setProperty('--ring', favoriteColor);
    
    // Update gradient
    const [h, s, l] = favoriteColor.split(' ');
    const hue = parseInt(h);
    const saturation = s;
    const lightness = l;
    
    // Create gradient with slight variation
    const gradientHue = (hue + 30) % 360;
    const gradient = `linear-gradient(135deg, hsl(${favoriteColor}), hsl(${gradientHue} ${saturation} ${lightness}))`;
    document.documentElement.style.setProperty('--gradient-primary', gradient);
    
    // Update glow
    document.documentElement.style.setProperty('--glow-primary', `0 0 40px hsl(${favoriteColor} / 0.3)`);
    document.documentElement.style.setProperty('--glow-primary-hover', `0 0 50px hsl(${favoriteColor} / 0.5)`);
    
    // Update sidebar primary color
    document.documentElement.style.setProperty('--sidebar-primary', favoriteColor);
    document.documentElement.style.setProperty('--sidebar-ring', favoriteColor);
    
    // Update card shadow hover
    document.documentElement.style.setProperty('--card-shadow-hover', `0 8px 30px hsl(${favoriteColor} / 0.2)`);
  }, [favoriteColor]);

  const setFavoriteColor = (color: string) => {
    setFavoriteColorState(color);
  };

  const getColorHSL = () => favoriteColor;

  const getGradient = () => {
    const [h, s, l] = favoriteColor.split(' ');
    const hue = parseInt(h);
    const gradientHue = (hue + 30) % 360;
    return `linear-gradient(135deg, hsl(${favoriteColor}), hsl(${gradientHue} ${s} ${l}))`;
  };

  return (
    <ColorContext.Provider value={{ favoriteColor, setFavoriteColor, getColorHSL, getGradient }}>
      {children}
    </ColorContext.Provider>
  );
};

export const useColor = () => {
  const context = useContext(ColorContext);
  if (context === undefined) {
    throw new Error('useColor must be used within a ColorProvider');
  }
  return context;
};

