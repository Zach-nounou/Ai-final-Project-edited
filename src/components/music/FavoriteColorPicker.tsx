import { Palette } from 'lucide-react';
import { useColor, PRESET_COLORS } from '@/contexts/ColorContext';
import { useState } from 'react';

export const FavoriteColorPicker = () => {
  const { favoriteColor, setFavoriteColor } = useColor();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="nav-link w-full"
        title="Choose your favorite color"
      >
        <Palette className="w-5 h-5" />
        <span>Theme Color</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute bottom-full left-0 mb-2 z-50 bg-card border border-border rounded-lg p-4 shadow-xl w-56">
            <h4 className="text-sm font-semibold text-foreground mb-3">Choose Theme Color</h4>
            <div className="grid grid-cols-4 gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => {
                    setFavoriteColor(color.value);
                    setIsOpen(false);
                  }}
                  className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 ${
                    favoriteColor === color.value
                      ? 'border-foreground scale-110 ring-2 ring-primary'
                      : 'border-border hover:border-foreground/50'
                  }`}
                  style={{
                    background: `hsl(${color.value})`,
                  }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

