import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, Sparkles, Shuffle, KeyRound, Loader2, ArrowLeft } from 'lucide-react';

interface AuthPageProps {
  onBackToLanding: () => void;
}

const GUEST_ADJECTIVES = ['Quantum', 'Hyper', 'Neon', 'Cosmic', 'Silent', 'Aero', 'Solar', 'Delta', 'Cyber'];
const GUEST_NOUNS = ['Ninja', 'Rider', 'Voyager', 'Pixel', 'Pulse', 'Nova', 'Beast', 'Ghost', 'Stalker'];
const AVATAR_EMOJIS = ['🦊', '🦁', '🐳', '🐨', '🚀', '🛸', '🍕', '🎮', '🍩', '🥑', '👾', '🔥', '💎', '🌈'];

export const AuthPage: React.FC<AuthPageProps> = ({ onBackToLanding }) => {
  const { signIn, signUp, signInGuest } = useAuth();
  const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'guest'>('signin');
  
  // Input fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // Guest states
  const [guestName, setGuestName] = useState(() => generateRandomName());
  const [guestAvatar, setGuestAvatar] = useState(() => getRandomAvatar());
  
  // Utility states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function generateRandomName() {
    const adj = GUEST_ADJECTIVES[Math.floor(Math.random() * GUEST_ADJECTIVES.length)];
    const noun = GUEST_NOUNS[Math.floor(Math.random() * GUEST_NOUNS.length)];
    const num = Math.floor(100 + Math.random() * 900);
    return `${adj}${noun}${num}`;
  }

  function getRandomAvatar() {
    return AVATAR_EMOJIS[Math.floor(Math.random() * AVATAR_EMOJIS.length)];
  }

  const shuffleGuest = () => {
    setGuestName(generateRandomName());
    setGuestAvatar(getRandomAvatar());
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (activeTab === 'signin') {
        if (!email || !password) throw new Error('Please fill in all fields.');
        await signIn(email, password);
      } else if (activeTab === 'signup') {
        if (!email || !password || !name) throw new Error('Please fill in all fields.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        // Generate an initial random emoji avatar
        const defaultAvatar = getRandomAvatar();
        await signUp(email, password, name, defaultAvatar);
      } else {
        if (!guestName.trim()) throw new Error('Guest alias cannot be empty.');
        await signInGuest(guestName.trim(), guestAvatar);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper animate-fade-in" style={styles.container}>
      {/* Back button */}
      <button onClick={onBackToLanding} style={styles.backBtn} className="glass-btn">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Main Glass card */}
      <div className="glass-panel" style={styles.authCard}>
        {/* Glow Element */}
        <div style={styles.glowBg}></div>
        
        <div style={styles.cardHeader}>
          <h2 style={styles.title}>ConnectHub</h2>
          <p style={styles.subtitle}>Step into the real-time community hub</p>
        </div>

        {/* Tab switchers */}
        <div style={styles.tabsContainer} className="glass-panel">
          <button 
            type="button"
            onClick={() => { setActiveTab('signin'); setError(''); }} 
            style={{ 
              ...styles.tabBtn, 
              ...(activeTab === 'signin' ? styles.activeTab : {}) 
            }}
          >
            Sign In
          </button>
          <button 
            type="button"
            onClick={() => { setActiveTab('signup'); setError(''); }} 
            style={{ 
              ...styles.tabBtn, 
              ...(activeTab === 'signup' ? styles.activeTab : {}) 
            }}
          >
            Sign Up
          </button>
          <button 
            type="button"
            onClick={() => { setActiveTab('guest'); setError(''); }} 
            style={{ 
              ...styles.tabBtn, 
              ...(activeTab === 'guest' ? styles.activeTab : {}) 
            }}
          >
            Guest Login
          </button>
        </div>

        {/* Auth Forms */}
        <form onSubmit={handleAuthSubmit} style={styles.form}>
          {error && <div style={styles.errorAlert} className="animate-fade-in">{error}</div>}

          {activeTab === 'signup' && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Display Name</label>
              <div style={styles.inputWrapper}>
                <User size={18} style={styles.inputIcon} />
                <input 
                  type="text" 
                  placeholder="Your Name" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={styles.inputField} 
                  className="glass-input"
                  required
                />
              </div>
            </div>
          )}

          {activeTab !== 'guest' ? (
            <>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email Address</label>
                <div style={styles.inputWrapper}>
                  <Mail size={18} style={styles.inputIcon} />
                  <input 
                    type="email" 
                    placeholder="name@domain.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={styles.inputField} 
                    className="glass-input"
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Password</label>
                <div style={styles.inputWrapper}>
                  <Lock size={18} style={styles.inputIcon} />
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={styles.inputField} 
                    className="glass-input"
                    required
                  />
                </div>
              </div>
            </>
          ) : (
            /* Guest Login Content */
            <div style={styles.guestPanel} className="glass-panel">
              <div style={styles.avatarSetup}>
                <div style={styles.guestAvatarBadge} className="glass-panel">
                  {guestAvatar}
                </div>
                <button 
                  type="button" 
                  onClick={shuffleGuest} 
                  style={styles.shuffleBtn} 
                  className="glass-btn tooltip"
                  aria-label="Shuffle Username & Avatar"
                >
                  <Shuffle size={18} color="var(--primary)" />
                  <span className="tooltiptext">Shuffle Persona</span>
                </button>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Guest Username</label>
                <div style={styles.inputWrapper}>
                  <Sparkles size={18} style={styles.inputIcon} />
                  <input 
                    type="text" 
                    placeholder="Guest Alias" 
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    style={styles.inputField} 
                    className="glass-input"
                    required
                  />
                </div>
                <span style={styles.guestNotice}>Guests have full chat privileges but their data is session-only.</span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading} 
            className={`glass-btn ${activeTab === 'guest' ? 'btn-secondary' : 'btn-primary'}`} 
            style={styles.submitBtn}
          >
            {loading ? (
              <>
                <Loader2 size={18} style={styles.spinner} /> Authenticating...
              </>
            ) : (
              <>
                <KeyRound size={18} />
                {activeTab === 'signin' ? 'Sign In' : activeTab === 'signup' ? 'Create Account' : 'Enter as Guest'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    width: '100vw',
    padding: '20px',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    top: '30px',
    left: '30px',
    padding: '8px 16px',
    fontSize: '0.85rem',
    borderRadius: '30px',
    gap: '6px',
  },
  authCard: {
    width: '100%',
    maxWidth: '460px',
    padding: '40px 30px',
    borderRadius: 'var(--border-radius-lg)',
    position: 'relative',
    overflow: 'hidden',
    border: '1px solid var(--glass-border-hover)',
    boxShadow: '0 24px 60px rgba(0,0,0,0.7)',
  },
  glowBg: {
    position: 'absolute',
    top: '-30%',
    left: '-30%',
    right: '-30%',
    bottom: '60%',
    background: 'radial-gradient(ellipse at center, rgba(139,92,246,0.18) 0%, transparent 60%)',
    zIndex: -1,
    pointerEvents: 'none',
  },
  cardHeader: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '2.2rem',
    fontWeight: 800,
    fontFamily: 'var(--font-display)',
    letterSpacing: '-1px',
    background: 'linear-gradient(90deg, var(--text-main) 30%, var(--primary-hover) 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '8px',
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
  },
  tabsContainer: {
    display: 'flex',
    padding: '4px',
    borderRadius: '10px',
    background: 'rgba(0,0,0,0.2)',
    marginBottom: '28px',
    border: '1px solid rgba(255,255,255,0.03)',
  },
  tabBtn: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    padding: '10px 0',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    borderRadius: '6px',
    transition: 'all 0.25s ease',
  },
  activeTab: {
    background: 'rgba(255,255,255,0.06)',
    color: 'var(--text-main)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  errorAlert: {
    padding: '12px 16px',
    background: 'rgba(239, 68, 68, 0.12)',
    border: '1px solid rgba(239, 68, 68, 0.25)',
    borderRadius: 'var(--border-radius-sm)',
    color: '#f87171',
    fontSize: '0.85rem',
    fontWeight: 500,
    lineHeight: 1.4,
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    paddingLeft: '4px',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '16px',
    color: 'var(--text-dark)',
  },
  inputField: {
    width: '100%',
    paddingLeft: '46px',
  },
  guestPanel: {
    padding: '20px',
    borderRadius: 'var(--border-radius-md)',
    background: 'rgba(0,0,0,0.15)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  avatarSetup: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
  },
  guestAvatarBadge: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2rem',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--glass-border-hover)',
    boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
  },
  shuffleBtn: {
    width: '42px',
    height: '42px',
    padding: 0,
    borderRadius: '50%',
  },
  guestNotice: {
    fontSize: '0.75rem',
    color: 'var(--text-dark)',
    lineHeight: 1.3,
    paddingLeft: '4px',
  },
  submitBtn: {
    marginTop: '8px',
    padding: '14px 24px',
    fontSize: '1rem',
    borderRadius: '10px',
    gap: '10px',
  },
  spinner: {
    animation: 'spin 1s linear infinite',
  }
};

// Add raw CSS keyframe inject for spinning loader icon
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}
