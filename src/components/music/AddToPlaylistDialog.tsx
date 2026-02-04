import { useState } from 'react';
import { Track } from '@/types/music';
import { usePlaylists, Playlist } from '@/hooks/usePlaylists';
import { Plus, X } from 'lucide-react';

interface AddToPlaylistDialogProps {
  track: Track;
  isOpen: boolean;
  onClose: () => void;
}

export const AddToPlaylistDialog = ({ track, isOpen, onClose }: AddToPlaylistDialogProps) => {
  const { playlists, createPlaylist, addTrackToPlaylist } = usePlaylists();
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!isOpen) return null;

  const handleAddToPlaylist = (playlistId: string) => {
    addTrackToPlaylist(playlistId, track);
    onClose();
  };

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      const playlistId = createPlaylist(newPlaylistName.trim());
      addTrackToPlaylist(playlistId, track);
      setNewPlaylistName('');
      setShowCreateForm(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-lg p-6 w-full max-w-md shadow-xl z-50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-foreground">Add to Playlist</h3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-2">Select a playlist:</p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {playlists.map((playlist) => {
              const hasTrack = playlist.tracks.some(t => t.id === track.id);
              return (
                <button
                  key={playlist.id}
                  onClick={() => !hasTrack && handleAddToPlaylist(playlist.id)}
                  disabled={hasTrack}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    hasTrack
                      ? 'bg-muted/50 text-muted-foreground cursor-not-allowed'
                      : 'bg-secondary/50 hover:bg-secondary text-foreground'
                  }`}
                >
                  <div className="font-medium">{playlist.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {playlist.tracks.length} {playlist.tracks.length === 1 ? 'song' : 'songs'}
                    {hasTrack && ' • Already added'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {showCreateForm ? (
          <div className="space-y-2">
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Playlist name"
              className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCreatePlaylist();
                } else if (e.key === 'Escape') {
                  setShowCreateForm(false);
                  setNewPlaylistName('');
                }
              }}
            />
            <div className="flex gap-2">
              <button
                onClick={handleCreatePlaylist}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowCreateForm(false);
                  setNewPlaylistName('');
                }}
                className="px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowCreateForm(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary/50 hover:bg-secondary text-foreground rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Playlist</span>
          </button>
        )}
      </div>
    </div>
  );
};

