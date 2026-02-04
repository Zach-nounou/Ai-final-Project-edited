import { useState, useEffect } from 'react';
import { Home, Search, Library, Heart, ListMusic, LogIn, UserPlus, LogOut, User } from 'lucide-react';
import { FavoriteColorPicker } from './FavoriteColorPicker';
import { AuthDialog } from '@/components/auth/AuthDialog';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

export const Sidebar = ({ activeView, onViewChange }: SidebarProps) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = localStorage.getItem('currentUser');
    return stored ? JSON.parse(stored) : null;
  });

  const handleSignIn = () => {
    setAuthMode('signin');
    setShowAuthDialog(true);
  };

  const handleSignUp = () => {
    setAuthMode('signup');
    setShowAuthDialog(true);
  };

  const handleSignOut = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    window.location.reload();
  };

  const handleAuthSuccess = () => {
    const stored = localStorage.getItem('currentUser');
    setCurrentUser(stored ? JSON.parse(stored) : null);
  };

  // Listen for storage changes to update user state
  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem('currentUser');
      setCurrentUser(stored ? JSON.parse(stored) : null);
    };
    window.addEventListener('storage', handleStorageChange);
    // Also listen for custom events
    window.addEventListener('userUpdated', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userUpdated', handleStorageChange);
    };
  }, []);
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'library', label: 'Your Library', icon: Library },
  ];

  return (
    <aside className="fixed left-0 top-0 bottom-20 w-64 bg-sidebar p-4 flex flex-col gap-6 border-r border-sidebar-border">
      <div className="flex items-center gap-2 px-4 py-2">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
          <ListMusic className="w-5 h-5 text-primary-foreground" />
        </div>
        <span className="text-xl font-bold gradient-text">Melodify</span>
      </div>

      <nav className="space-y-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`nav-link w-full ${activeView === id ? 'active' : ''}`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="flex-1" />

      <div className="h-px bg-border" />

      <div className="px-4 space-y-2">
        <FavoriteColorPicker />
        
        {/* Auth Section */}
        <div className="space-y-1 pt-2">
          {currentUser ? (
            <>
              <div className="px-4 py-2 bg-secondary/50 rounded-lg mb-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground truncate">
                    {currentUser.name || currentUser.email}
                  </span>
                </div>
              </div>
              <button
                className="nav-link w-full"
                onClick={handleSignOut}
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <button
                className="nav-link w-full"
                onClick={handleSignIn}
                title="Sign In"
              >
                <LogIn className="w-5 h-5" />
                <span>Sign In</span>
              </button>
              <button
                className="nav-link w-full"
                onClick={handleSignUp}
                title="Sign Up"
              >
                <UserPlus className="w-5 h-5" />
                <span>Sign Up</span>
              </button>
            </>
          )}
        </div>
      </div>

      <AuthDialog
        isOpen={showAuthDialog}
        mode={authMode}
        onClose={() => {
          setShowAuthDialog(false);
          setTimeout(() => handleAuthSuccess(), 100);
        }}
        onSwitchMode={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
      />
    </aside>
  );
};
