import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiService, getFirebaseConfig, updateFirebaseConfig, isSimulationMode } from '../services/firebase';
import type { ChatRoomType } from '../services/firebase';
import { 
  Search, Plus, LogOut, Sun, Moon, Database, Users, User, Calendar, 
  MessageSquare, Sparkles, X, Settings, ArrowRight, ShieldAlert 
} from 'lucide-react';

interface LobbyProps {
  onSelectRoom: (roomId: string) => void;
}

export const Lobby: React.FC<LobbyProps> = ({ onSelectRoom }) => {
  const { currentUser, logout, theme, toggleTheme, addToast } = useAuth();
  
  // Rooms & search states
  const [rooms, setRooms] = useState<ChatRoomType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Create Room modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomDesc, setNewRoomDesc] = useState('');
  const [creating, setCreating] = useState(false);

  // Firebase config drawer state
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [projectId, setProjectId] = useState('');
  const [authDomain, setAuthDomain] = useState('');
  const [storageBucket, setStorageBucket] = useState('');
  const [messagingSenderId, setMessagingSenderId] = useState('');
  const [appId, setAppId] = useState('');

  // Load existing Firebase config in state if any
  useEffect(() => {
    const config = getFirebaseConfig();
    if (config) {
      setApiKey(config.apiKey || '');
      setProjectId(config.projectId || '');
      setAuthDomain(config.authDomain || '');
      setStorageBucket(config.storageBucket || '');
      setMessagingSenderId(config.messagingSenderId || '');
      setAppId(config.appId || '');
    }
  }, []);

  // Sync rooms in real-time
  useEffect(() => {
    setLoading(true);
    const unsubscribe = apiService.listenRooms((roomList) => {
      setRooms(roomList);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Handle room creation
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!newRoomName.trim()) {
      addToast('Room name cannot be empty', 'error');
      return;
    }

    setCreating(true);
    try {
      const room = await apiService.createRoom(
        newRoomName.trim(),
        newRoomDesc.trim(),
        currentUser.uid,
        currentUser.displayName
      );
      addToast(`Room "${newRoomName}" created!`, 'success');
      setShowCreateModal(false);
      setNewRoomName('');
      setNewRoomDesc('');
      onSelectRoom(room.id);
    } catch (err: any) {
      addToast(err.message || 'Failed to create room', 'error');
    } finally {
      setCreating(false);
    }
  };

  // Save config details
  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !projectId.trim()) {
      addToast('API Key and Project ID are required', 'error');
      return;
    }
    
    const newConfig = {
      apiKey: apiKey.trim(),
      projectId: projectId.trim(),
      authDomain: authDomain.trim(),
      storageBucket: storageBucket.trim(),
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim(),
    };
    
    updateFirebaseConfig(newConfig);
    addToast('Firebase config updated. Reloading...', 'success');
  };

  const handleResetConfig = () => {
    updateFirebaseConfig(null);
    addToast('Reverted to demo offline simulation. Reloading...', 'info');
  };

  // Filter room cards based on search query
  const filteredRooms = rooms.filter(room => 
    room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div style={styles.lobbyContainer} className="animate-fade-in">
      {/* Top Banner indicating Simulation mode */}
      {isSimulationMode && (
        <div style={styles.demoBanner}>
          <div style={styles.demoBannerContent}>
            <ShieldAlert size={16} />
            <span>Currently running in <strong>Offline Demo Mode</strong>. Data is persistent inside your browser.</span>
          </div>
          <button onClick={() => setShowConfigDrawer(true)} style={styles.bannerBtn}>
            Connect Firebase
          </button>
        </div>
      )}

      {/* Header Bar */}
      <header style={styles.lobbyHeader} className="glass-panel">
        <div style={styles.branding}>
          <div style={styles.logoIcon}>
            <MessageSquare size={22} color="var(--primary)" />
          </div>
          <h1 style={styles.brandingText}>ConnectHub</h1>
        </div>

        {/* Search */}
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search rooms..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
            className="glass-input"
          />
        </div>

        {/* User bar */}
        <div style={styles.profileBar}>
          <div style={styles.userProfile}>
            <span style={styles.userAvatar}>{currentUser?.photoURL || '👤'}</span>
            <div style={styles.userInfo}>
              <div style={styles.userName}>{currentUser?.displayName}</div>
              <div style={styles.userStatusLine}>
                <span className="status-indicator status-online"></span>
                <span>Active</span>
              </div>
            </div>
          </div>

          <div style={styles.headerActions}>
            <button 
              onClick={toggleTheme} 
              style={styles.iconBtn} 
              className="glass-btn tooltip"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={18} color="var(--secondary)" /> : <Moon size={18} color="var(--primary)" />}
              <span className="tooltiptext">Toggle Theme</span>
            </button>
            <button 
              onClick={() => setShowConfigDrawer(true)} 
              style={styles.iconBtn} 
              className="glass-btn tooltip"
              aria-label="Firebase Configurations"
            >
              <Database size={18} color={isSimulationMode ? 'var(--text-muted)' : 'var(--secondary)'} />
              <span className="tooltiptext">Firebase Config</span>
            </button>
            <button 
              onClick={logout} 
              style={styles.logoutBtn} 
              className="glass-btn tooltip"
              aria-label="Log Out"
            >
              <LogOut size={18} />
              <span className="tooltiptext">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Content */}
      <main style={styles.mainContent}>
        <div style={styles.sectionTitleRow}>
          <div>
            <h2 style={styles.sectionTitle}>Explore Communities</h2>
            <p style={styles.sectionSub}>Join a room to start talking instantly</p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="glass-btn btn-primary" style={styles.createBtn}>
            <Plus size={18} /> Create Room
          </button>
        </div>

        {loading ? (
          /* Skeleton loading grids */
          <div style={styles.grid}>
            {[1, 2, 3].map(i => (
              <div key={i} className="glass-panel skeleton" style={{ ...styles.card, height: '220px' }}></div>
            ))}
          </div>
        ) : filteredRooms.length > 0 ? (
          <div style={styles.grid}>
            {filteredRooms.map(room => (
              <div 
                key={room.id} 
                onClick={() => onSelectRoom(room.id)}
                className="glass-panel glass-panel-hover" 
                style={styles.card}
              >
                <div style={styles.cardHeader}>
                  <h3 style={styles.cardRoomName}>{room.name}</h3>
                  <div style={styles.memberBadge} className="glass-panel">
                    <Users size={12} />
                    <span>{room.membersCount || 1}</span>
                  </div>
                </div>
                <p style={styles.cardDesc}>{room.description || 'No description provided.'}</p>
                
                <div style={styles.cardFooter}>
                  <div style={styles.creatorInfo}>
                    <User size={12} color="var(--text-dark)" />
                    <span>{room.creatorName}</span>
                  </div>
                  <div style={styles.cardDate}>
                    <Calendar size={12} color="var(--text-dark)" />
                    <span>{formatDate(room.createdAt)}</span>
                  </div>
                </div>
                <div style={styles.joinOverlay}>
                  <span>Enter Room</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State Illustration */
          <div style={styles.emptyState} className="glass-panel">
            <Sparkles size={48} color="var(--primary)" style={{ opacity: 0.6, marginBottom: '16px' }} />
            <h3>No Rooms Found</h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>
              We couldn't find any rooms matching your search. Create one to kick things off!
            </p>
            <button onClick={() => setShowCreateModal(true)} className="glass-btn btn-secondary" style={{ marginTop: '20px' }}>
              Create Room
            </button>
          </div>
        )}
      </main>

      {/* CREATE ROOM MODAL */}
      {showCreateModal && (
        <div style={styles.modalOverlay} className="animate-fade-in">
          <div style={styles.modalContent} className="glass-panel animate-fade-in-up">
            <div style={styles.modalHeader}>
              <h3>Create Chat Room</h3>
              <button onClick={() => setShowCreateModal(false)} style={styles.closeModalBtn}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateRoom} style={styles.modalForm}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Room Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. general-talks, code-review" 
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  style={styles.modalInput}
                  className="glass-input"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Description</label>
                <textarea 
                  placeholder="What is this room about?" 
                  value={newRoomDesc}
                  onChange={(e) => setNewRoomDesc(e.target.value)}
                  style={{ ...styles.modalInput, height: '100px', resize: 'none' }}
                  className="glass-input"
                />
              </div>

              <div style={styles.modalActions}>
                <button type="button" onClick={() => setShowCreateModal(false)} style={styles.cancelBtn} className="glass-btn">
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="glass-btn btn-primary">
                  {creating ? 'Creating...' : 'Create & Join'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FIREBASE CONFIG CONFIGURATION DRAWER */}
      {showConfigDrawer && (
        <div style={styles.modalOverlay} className="animate-fade-in" onClick={() => setShowConfigDrawer(false)}>
          <div 
            style={styles.drawerContent} 
            className="glass-panel" 
            onClick={e => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Settings size={20} color="var(--primary)" />
                <h3 style={{ margin: 0 }}>Firebase Settings</h3>
              </div>
              <button onClick={() => setShowConfigDrawer(false)} style={styles.closeModalBtn}>
                <X size={20} />
              </button>
            </div>

            <p style={styles.drawerText}>
              Input your Firebase Web App configuration credentials to sync messages and user status to your live database. If blank, demo simulator is used.
            </p>

            <form onSubmit={handleSaveConfig} style={styles.drawerForm}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>API Key</label>
                <input 
                  type="text" 
                  placeholder="AIzaSy..." 
                  value={apiKey} 
                  onChange={e => setApiKey(e.target.value)} 
                  style={styles.modalInput} 
                  className="glass-input"
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Project ID</label>
                <input 
                  type="text" 
                  placeholder="connecthub-1234" 
                  value={projectId} 
                  onChange={e => setProjectId(e.target.value)} 
                  style={styles.modalInput} 
                  className="glass-input"
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Auth Domain</label>
                <input 
                  type="text" 
                  placeholder="connecthub-1234.firebaseapp.com" 
                  value={authDomain} 
                  onChange={e => setAuthDomain(e.target.value)} 
                  style={styles.modalInput} 
                  className="glass-input"
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Storage Bucket</label>
                <input 
                  type="text" 
                  placeholder="connecthub-1234.appspot.com" 
                  value={storageBucket} 
                  onChange={e => setStorageBucket(e.target.value)} 
                  style={styles.modalInput} 
                  className="glass-input"
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Messaging Sender ID</label>
                <input 
                  type="text" 
                  placeholder="9876543210" 
                  value={messagingSenderId} 
                  onChange={e => setMessagingSenderId(e.target.value)} 
                  style={styles.modalInput} 
                  className="glass-input"
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>App ID</label>
                <input 
                  type="text" 
                  placeholder="1:9876:web:abcd" 
                  value={appId} 
                  onChange={e => setAppId(e.target.value)} 
                  style={styles.modalInput} 
                  className="glass-input"
                />
              </div>

              <div style={styles.drawerActions}>
                <button 
                  type="button" 
                  onClick={handleResetConfig} 
                  style={styles.resetBtn} 
                  className="glass-btn"
                >
                  Use Demo Mode
                </button>
                <button type="submit" className="glass-btn btn-primary" style={{ flex: 1 }}>
                  Save & Reload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  lobbyContainer: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    width: '100%',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '24px 4vw',
  },
  demoBanner: {
    background: 'rgba(234, 179, 8, 0.12)',
    border: '1px solid rgba(234, 179, 8, 0.25)',
    borderRadius: '100px',
    padding: '12px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    fontSize: '0.85rem',
    gap: '12px',
    flexWrap: 'wrap',
  },
  demoBannerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#fef08a',
  },
  bannerBtn: {
    background: 'rgba(255,255,255,0.08)',
    border: '1.5px solid rgba(234, 179, 8, 0.3)',
    color: '#fef08a',
    borderRadius: '50px',
    padding: '6px 16px',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  lobbyHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 28px',
    borderRadius: 'var(--border-radius-lg)',
    gap: '24px',
    flexWrap: 'wrap',
  },
  branding: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  brandingText: {
    fontSize: '1.3rem',
    fontWeight: 800,
    fontFamily: 'var(--font-display)',
    letterSpacing: '-0.5px',
  },
  logoIcon: {
    background: 'rgba(139, 92, 246, 0.12)',
    padding: '6px',
    borderRadius: '50%',
    display: 'flex',
  },
  searchWrapper: {
    position: 'relative',
    flex: 1,
    maxWidth: '400px',
    minWidth: '200px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    color: 'var(--text-dark)',
  },
  searchInput: {
    width: '100%',
    paddingLeft: '44px',
    borderRadius: '100px',
  },
  profileBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  userProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.06)',
    border: '1.5px solid var(--glass-border-hover)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.25rem',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontWeight: 700,
    fontSize: '0.9rem',
  },
  userStatusLine: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '2px',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  iconBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    padding: 0,
  },
  logoutBtn: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    padding: 0,
    color: 'var(--accent)',
    borderColor: 'rgba(236,72,153,0.15)',
  },
  mainContent: {
    marginTop: '40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
  },
  sectionTitleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: '1.6rem',
    fontWeight: 700,
    fontFamily: 'var(--font-display)',
  },
  sectionSub: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    marginTop: '4px',
  },
  createBtn: {
    borderRadius: '50px',
    padding: '10px 24px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '24px',
  },
  card: {
    padding: '24px',
    position: 'relative',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '240px',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
  },
  cardRoomName: {
    fontSize: '1.15rem',
    fontWeight: 700,
    fontFamily: 'var(--font-display)',
    letterSpacing: '-0.3px',
    lineHeight: 1.3,
  },
  memberBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 8px',
    borderRadius: '30px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--secondary)',
  },
  cardDesc: {
    color: 'var(--text-muted)',
    fontSize: '0.88rem',
    lineHeight: 1.5,
    flex: 1,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.75rem',
    color: 'var(--text-dark)',
    borderTop: '1px solid var(--glass-border)',
    paddingTop: '12px',
  },
  creatorInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  cardDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  joinOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(139, 92, 246, 0.9)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '8px',
    color: '#fff',
    fontWeight: 700,
    opacity: 0,
    transform: 'translateY(100%)',
    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  // We apply the hover selectors in inline React via CSS stylesheet inserts
  emptyState: {
    padding: '60px 40px',
    textAlign: 'center',
    borderRadius: 'var(--border-radius-lg)',
  },
  // Modal styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.65)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    width: '90%',
    maxWidth: '480px',
    padding: '30px',
    borderRadius: 'var(--border-radius-lg)',
    boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
    border: '1px solid var(--glass-border-hover)',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeModalBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '4px',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '0.82rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
  },
  modalInput: {
    width: '100%',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '10px',
  },
  cancelBtn: {
    padding: '10px 20px',
  },
  // Drawer Styles
  drawerContent: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    maxWidth: '440px',
    padding: '40px 30px',
    borderLeft: '1px solid var(--glass-border-hover)',
    boxShadow: '-20px 0 60px rgba(0,0,0,0.8)',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    overflowY: 'auto',
    animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  drawerText: {
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    lineHeight: 1.5,
  },
  drawerForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  drawerActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '10px',
  },
  resetBtn: {
    borderColor: 'rgba(239, 68, 68, 0.25)',
    color: '#f87171',
    flex: 1,
  }
};

// Add standard css rules for custom hover effect inside React style tags
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    .glass-panel-hover:hover .join-overlay-label {
      opacity: 1;
    }
    /* Select standard card classes */
    .glass-panel-hover:hover div[style*="joinOverlay"] {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);
}
