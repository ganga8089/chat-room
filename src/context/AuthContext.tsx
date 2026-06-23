import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../services/firebase';
import type { AppUser } from '../services/firebase';

export interface ToastType {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AuthContextProps {
  currentUser: AppUser | null;
  loading: boolean;
  toasts: ToastType[];
  addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  signIn: (email: string, pass: string) => Promise<void>;
  signUp: (email: string, pass: string, name: string, avatar: string) => Promise<void>;
  signInGuest: (name: string, avatar: string) => Promise<void>;
  logout: () => Promise<void>;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastType[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load and apply theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('connecthub_theme') as 'dark' | 'light';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('connecthub_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    addToast(`Switched to ${nextTheme} theme`, 'info');
  };

  // Toast Notifier
  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Auth Listener
  useEffect(() => {
    const unsubscribe = apiService.onAuthChanged((user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync online status when page visible/inactive
  useEffect(() => {
    if (!currentUser) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        apiService.setUserStatus(currentUser.uid, 'online');
      } else {
        apiService.setUserStatus(currentUser.uid, 'offline');
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Set to online initially
    apiService.setUserStatus(currentUser.uid, 'online');

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      // Set to offline when unmounting (logging out or closing)
      apiService.setUserStatus(currentUser.uid, 'offline');
    };
  }, [currentUser]);

  const signIn = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const user = await apiService.signIn(email, pass);
      setCurrentUser(user);
      addToast(`Welcome back, ${user.displayName}!`, 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to sign in', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, pass: string, name: string, avatar: string) => {
    setLoading(true);
    try {
      const user = await apiService.signUp(email, pass, name, avatar);
      setCurrentUser(user);
      addToast(`Account created! Welcome, ${name}.`, 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to sign up', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signInGuest = async (name: string, avatar: string) => {
    setLoading(true);
    try {
      const user = await apiService.signInGuest(name, avatar);
      setCurrentUser(user);
      addToast(`Logged in as guest: ${user.displayName}`, 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed guest sign in', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (currentUser) {
      const name = currentUser.displayName;
      try {
        await apiService.signOut(currentUser.uid);
        setCurrentUser(null);
        addToast(`Goodbye, ${name}! You have logged out.`, 'info');
      } catch (err: any) {
        addToast(err.message || 'Failed to sign out', 'error');
      }
    }
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      loading,
      toasts,
      addToast,
      removeToast,
      signIn,
      signUp,
      signInGuest,
      logout,
      theme,
      toggleTheme
    }}>
      {children}
      
      {/* Sleek toast animation display */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type} glass-panel`}>
            <span>{t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
