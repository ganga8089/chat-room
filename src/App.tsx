import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { Lobby } from './components/Lobby';
import { ChatRoom } from './components/ChatRoom';
import { Loader2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const { currentUser, loading } = useAuth();
  
  // Navigation states
  const [currentView, setCurrentView] = useState<'landing' | 'auth' | 'lobby' | 'chat'>('landing');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  // Synchronize authentication state shifts
  useEffect(() => {
    if (!loading) {
      if (currentUser) {
        if (activeRoomId) {
          setCurrentView('chat');
        } else {
          setCurrentView('lobby');
        }
      } else {
        // If logged out, redirect accordingly
        if (currentView === 'lobby' || currentView === 'chat') {
          setCurrentView('landing');
          setActiveRoomId(null);
        }
      }
    }
  }, [currentUser, loading, activeRoomId]);

  // Loader screen
  if (loading) {
    return (
      <div style={styles.loadingScreen}>
        <div style={styles.loaderContainer} className="glass-panel">
          <Loader2 size={36} color="var(--primary)" style={styles.spinner} />
          <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
            Syncing ConnectHub...
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Establishing secure connection</p>
        </div>
      </div>
    );
  }

  // Render view
  switch (currentView) {
    case 'landing':
      return <LandingPage onEnterApp={() => setCurrentView('auth')} />;
    case 'auth':
      return <AuthPage onBackToLanding={() => setCurrentView('landing')} />;
    case 'lobby':
      return (
        <Lobby 
          onSelectRoom={(roomId) => {
            setActiveRoomId(roomId);
            setCurrentView('chat');
          }} 
        />
      );
    case 'chat':
      return activeRoomId ? (
        <ChatRoom 
          roomId={activeRoomId} 
          onBackToLobby={() => {
            setActiveRoomId(null);
            setCurrentView('lobby');
          }} 
          onSelectRoom={setActiveRoomId}
        />
      ) : (
        <Lobby 
          onSelectRoom={(roomId) => {
            setActiveRoomId(roomId);
            setCurrentView('chat');
          }} 
        />
      );
    default:
      return <LandingPage onEnterApp={() => setCurrentView('auth')} />;
  }
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  loadingScreen: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    width: '100vw',
  },
  loaderContainer: {
    padding: '40px',
    borderRadius: 'var(--border-radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    textAlign: 'center',
    border: '1px solid var(--glass-border-hover)',
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
  },
  spinner: {
    animation: 'spin 1s linear infinite',
  }
};

export default App;
