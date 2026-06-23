import React from 'react';
import { MessageSquare, Users, Zap, Sparkles, ArrowRight, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LandingPageProps {
  onEnterApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { theme, toggleTheme } = useAuth();

  return (
    <div className="landing-container animate-fade-in" style={styles.container}>
      {/* Header */}
      <header style={styles.header} className="glass-panel">
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>
            <MessageSquare size={24} color="var(--primary)" />
          </div>
          <span style={styles.logoText}>ConnectHub</span>
        </div>
        <div style={styles.headerActions}>
          <button 
            onClick={toggleTheme} 
            style={styles.themeToggle} 
            className="tooltip"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={20} color="var(--secondary)" /> : <Moon size={20} color="var(--primary)" />}
            <span className="tooltiptext">Toggle Theme</span>
          </button>
          <button onClick={onEnterApp} className="glass-btn btn-primary" style={styles.headerBtn}>
            Enter App
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main style={styles.heroSection}>
        <div style={styles.heroLeft} className="animate-fade-in-up">
          <div style={styles.badge} className="glass-panel">
            <Sparkles size={14} color="var(--accent)" />
            <span>Next-Gen Community Platform</span>
          </div>
          <h1 style={styles.heroTitle}>
            Connect. Chat. <br />
            <span style={styles.gradientText}>Collaborate.</span> <br />
            Instantly.
          </h1>
          <p style={styles.heroSubtitle}>
            Experience real-time messaging wrapped in a stunning glassmorphic interface. 
            ConnectHub brings communities, developers, and friends together in private, 
            interactive rooms with zero configuration needed.
          </p>
          <div style={styles.ctaGroup}>
            <button onClick={onEnterApp} className="glass-btn btn-primary" style={styles.ctaBtn}>
              Get Started Free <ArrowRight size={18} />
            </button>
            <a href="#features" style={styles.secondaryLink}>Explore Features</a>
          </div>
        </div>

        {/* Hero Visual Mockup */}
        <div style={styles.heroRight} className="animate-fade-in-up">
          <div className="glass-panel" style={styles.mockupFrame}>
            <div style={styles.mockupHeader}>
              <div style={styles.mockupDots}>
                <span style={{ ...styles.mockupDot, background: '#ef4444' }}></span>
                <span style={{ ...styles.mockupDot, background: '#eab308' }}></span>
                <span style={{ ...styles.mockupDot, background: '#22c55e' }}></span>
              </div>
              <div style={styles.mockupTitle} className="glass-panel"># developer-chat</div>
            </div>
            
            <div style={styles.mockupChatArea}>
              <div style={styles.mockupMsg}>
                <span style={styles.mockupAvatar}>✨</span>
                <div>
                  <div style={styles.mockupSender}>Nova <span style={styles.mockupTime}>10:42 PM</span></div>
                  <div style={styles.mockupBubble} className="glass-panel">Check out the neon glow and backdrop blurs!</div>
                </div>
              </div>
              
              <div style={{ ...styles.mockupMsg, justifyContent: 'flex-end', flexDirection: 'row-reverse' }}>
                <span style={styles.mockupAvatar}>👤</span>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <div style={styles.mockupSender}>You <span style={styles.mockupTime}>10:43 PM</span></div>
                  <div style={{ ...styles.mockupBubble, background: 'var(--primary)', color: 'white' }}>
                    Wow! This feels extremely fluid and premium! ⚡
                  </div>
                </div>
              </div>
              
              <div style={styles.mockupMsg}>
                <span style={styles.mockupAvatar}>⚡</span>
                <div>
                  <div style={styles.mockupSender}>Pulse <span style={styles.mockupTime}>10:44 PM</span></div>
                  <div style={styles.mockupBubble} className="glass-panel">
                    <span style={styles.typingDots}>
                      <span style={styles.mockupTypingText}>Pulse is typing</span>
                      <span className="typing-dots">
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Grid */}
      <section id="features" style={styles.featuresSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Engineered for Modern Interaction</h2>
          <p style={styles.sectionSubtitle}>Combining speed, design and customization under one premium hub.</p>
        </div>

        <div style={styles.grid}>
          <div className="glass-panel glass-panel-hover" style={styles.card}>
            <div style={{ ...styles.cardIconBg, color: 'var(--primary)' }}>
              <Zap size={24} />
            </div>
            <h3 style={styles.cardTitle}>Real-time Sync</h3>
            <p style={styles.cardText}>Powered by Firebase Firestore. Your messages, typing states, and rooms sync instantly without refreshing.</p>
          </div>

          <div className="glass-panel glass-panel-hover" style={styles.card}>
            <div style={{ ...styles.cardIconBg, color: 'var(--secondary)' }}>
              <Users size={24} />
            </div>
            <h3 style={styles.cardTitle}>Guest & Secure Login</h3>
            <p style={styles.cardText}>Register with email & password, or enter instantly as a Guest with a custom randomized avatar alias.</p>
          </div>

          <div className="glass-panel glass-panel-hover" style={styles.card}>
            <div style={{ ...styles.cardIconBg, color: 'var(--accent)' }}>
              <Sparkles size={24} />
            </div>
            <h3 style={styles.cardTitle}>Glassmorphic UI</h3>
            <p style={styles.cardText}>Tailored neon styling, responsive multi-pane layout, animated gradients, and high blur backdrops.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>&copy; {new Date().getFullYear()} ConnectHub. Created with React & Firebase.</p>
      </footer>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    width: '100%',
    padding: '0 4vw',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    marginTop: '24px',
    borderRadius: '100px',
    zIndex: 10,
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    background: 'rgba(139, 92, 246, 0.15)',
    padding: '8px',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: '1.4rem',
    fontWeight: 800,
    fontFamily: 'var(--font-display)',
    letterSpacing: '-0.5px',
    background: 'linear-gradient(90deg, var(--text-main) 30%, var(--primary-hover) 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  themeToggle: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--glass-border)',
    borderRadius: '50%',
    width: '42px',
    height: '42px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  headerBtn: {
    padding: '10px 20px',
    borderRadius: '50px',
    fontSize: '0.9rem',
  },
  heroSection: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    gap: '40px',
    alignItems: 'center',
    padding: '80px 0',
    minHeight: '75vh',
  },
  heroLeft: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '24px',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 14px',
    borderRadius: '50px',
    fontSize: '0.85rem',
    fontWeight: 600,
    border: '1px solid rgba(236, 72, 153, 0.2)',
  },
  heroTitle: {
    fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
    lineHeight: 1.1,
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    letterSpacing: '-2px',
  },
  gradientText: {
    background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroSubtitle: {
    fontSize: '1.15rem',
    color: 'var(--text-muted)',
    lineHeight: 1.6,
    maxWidth: '540px',
  },
  ctaGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    marginTop: '12px',
  },
  ctaBtn: {
    padding: '16px 36px',
    borderRadius: '50px',
    fontSize: '1.05rem',
    gap: '12px',
  },
  secondaryLink: {
    color: 'var(--text-main)',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.95rem',
    borderBottom: '1px solid transparent',
    paddingBottom: '2px',
    transition: 'border-color 0.2s',
  },
  heroRight: {
    display: 'flex',
    justifyContent: 'center',
  },
  mockupFrame: {
    width: '100%',
    maxWidth: '460px',
    height: '350px',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: 'var(--border-radius-lg)',
    overflow: 'hidden',
    border: '1px solid var(--glass-border-hover)',
    boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
  },
  mockupHeader: {
    padding: '14px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid var(--glass-border)',
  },
  mockupDots: {
    display: 'flex',
    gap: '6px',
  },
  mockupDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  mockupTitle: {
    padding: '4px 12px',
    borderRadius: '6px',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  mockupChatArea: {
    flex: 1,
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    overflowY: 'hidden',
  },
  mockupMsg: {
    display: 'flex',
    gap: '10px',
    alignItems: 'flex-start',
  },
  mockupAvatar: {
    width: '32px',
    height: '32px',
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.9rem',
    border: '1px solid var(--glass-border)',
  },
  mockupSender: {
    fontSize: '0.75rem',
    fontWeight: 700,
    marginBottom: '4px',
  },
  mockupTime: {
    fontWeight: 400,
    color: 'var(--text-dark)',
    marginLeft: '6px',
  },
  mockupBubble: {
    padding: '8px 14px',
    borderRadius: '12px',
    fontSize: '0.85rem',
    lineHeight: 1.4,
    maxWidth: '280px',
    borderTopLeftRadius: '2px',
  },
  mockupTypingText: {
    marginRight: '6px',
    color: 'var(--text-dark)',
  },
  featuresSection: {
    padding: '80px 0',
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '60px',
  },
  sectionTitle: {
    fontSize: '2.2rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    marginBottom: '16px',
  },
  sectionSubtitle: {
    color: 'var(--text-muted)',
    fontSize: '1.05rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '30px',
  },
  card: {
    padding: '36px',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  cardIconBg: {
    background: 'rgba(255,255,255,0.04)',
    width: '54px',
    height: '54px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'inset 0 0 10px rgba(255,255,255,0.05)',
  },
  cardTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    fontFamily: 'var(--font-display)',
  },
  cardText: {
    color: 'var(--text-muted)',
    lineHeight: 1.6,
    fontSize: '0.95rem',
  },
  footer: {
    textAlign: 'center',
    padding: '40px 0',
    color: 'var(--text-dark)',
    fontSize: '0.9rem',
    borderTop: '1px solid var(--glass-border)',
    marginTop: 'auto',
  }
};

// Add responsive behavior using JS queries or standard media overrides
if (typeof window !== 'undefined') {
  const checkMedia = () => {
    const isMobile = window.innerWidth <= 768;
    if (styles.heroSection) {
      styles.heroSection.gridTemplateColumns = isMobile ? '1fr' : '1.2fr 1fr';
      styles.heroSection.padding = isMobile ? '40px 0' : '80px 0';
    }
  };
  window.addEventListener('resize', checkMedia);
  // initial check
  setTimeout(checkMedia, 100);
}
