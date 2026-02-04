import { useState } from 'react';
import { usePlaylists } from '@/hooks/usePlaylists';
import { X, Plus } from 'lucide-react';

interface CreatePlaylistDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreatePlaylistDialog = ({ isOpen, onClose }: CreatePlaylistDialogProps) => {
  const { createPlaylist } = usePlaylists();
  const [playlistName, setPlaylistName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!playlistName.trim()) {
      setError('Please enter a playlist name');
      return;
    }

    createPlaylist(playlistName.trim());
    setPlaylistName('');
    setError('');
    onClose();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreate();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-lg p-6 w-full max-w-md shadow-xl z-[101]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-foreground">Create New Playlist</h3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="playlist-name" className="block text-sm font-medium text-foreground mb-2">
              Playlist Name
            </label>
            <input
              id="playlist-name"
              type="text"
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter playlist name..."
              className="w-full px-3 py-2 bg-secondary/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              autoFocus
            />
            {error && <p className="text-sm text-destructive mt-1">{error}</p>}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};