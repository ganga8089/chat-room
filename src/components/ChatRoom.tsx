import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  apiService 
} from '../services/firebase';
import type { ChatRoomType, MessageType, TypingState, AppUser } from '../services/firebase';
import { 
  ArrowLeft, Send, Smile, Paperclip, Search, Info, 
  Trash2, X, Edit, FileText, Sparkles, AlignJustify
} from 'lucide-react';

interface ChatRoomProps {
  roomId: string;
  onBackToLobby: () => void;
  onSelectRoom: (roomId: string) => void;
}

const POPULAR_EMOJIS = ['👋', '😊', '😂', '❤️', '👍', '🔥', '🚀', '🎉', '👀', '✨', '😭', '😮', '💻', '💯', '🤔', '🙌'];

export const ChatRoom: React.FC<ChatRoomProps> = ({ roomId, onBackToLobby, onSelectRoom }) => {
  const { currentUser, addToast } = useAuth();
  
  // Database states
  const [currentRoom, setCurrentRoom] = useState<ChatRoomType | null>(null);
  const [rooms, setRooms] = useState<ChatRoomType[]>([]);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingState>({});
  const [activeUsers, setActiveUsers] = useState<AppUser[]>([]);

  // Local interactive states
  const [msgText, setMsgText] = useState('');
  const [searchMsgQuery, setSearchMsgQuery] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; url: string; type: string } | null>(null);
  
  // Sidebar Toggles for responsive layouts
  const [showLeftSidebarMobile, setShowLeftSidebarMobile] = useState(false);
  const [showRightSidebarMobile, setShowRightSidebarMobile] = useState(false);
  
  // Typing state tracking
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<any>(null);

  // Edit / Delete states
  const [showEditMode, setShowEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // References
  const messageEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync Room list
  useEffect(() => {
    const unsubscribe = apiService.listenRooms((roomList) => {
      setRooms(roomList);
      const active = roomList.find(r => r.id === roomId);
      if (active) {
        setCurrentRoom(active);
        setEditName(active.name);
        setEditDesc(active.description);
      }
    });
    return () => unsubscribe();
  }, [roomId]);

  // Sync Messages
  useEffect(() => {
    setMessages([]);
    const unsubscribe = apiService.listenMessages(roomId, (msgs) => {
      setMessages(msgs);
      scrollToBottom();
    });
    return () => unsubscribe();
  }, [roomId]);

  // Sync Typing indicators
  useEffect(() => {
    const unsubscribe = apiService.listenTyping(roomId, (states) => {
      setTypingUsers(states);
    });
    return () => unsubscribe();
  }, [roomId]);

  // Sync User statuses
  useEffect(() => {
    const unsubscribe = apiService.listenActiveUsers((usersList) => {
      setActiveUsers(usersList);
    });
    return () => unsubscribe();
  }, []);

  // Auto Scroll
  const scrollToBottom = () => {
    setTimeout(() => {
      messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Keyboard and typing actions
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMsgText(e.target.value);
    
    if (!currentUser) return;

    if (!isTyping) {
      setIsTyping(true);
      apiService.setTyping(roomId, currentUser.uid, currentUser.displayName, true);
    }

    // Reset typing timeout
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      apiService.setTyping(roomId, currentUser.uid, currentUser.displayName, false);
    }, 3000);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!msgText.trim() && !attachedFile) return;

    const textToSend = msgText.trim();
    setMsgText('');
    
    // Clear typing indicator
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setIsTyping(false);
    apiService.setTyping(roomId, currentUser.uid, currentUser.displayName, false);

    const fileToUpload = attachedFile ? { name: attachedFile.name, url: attachedFile.url } : undefined;
    setAttachedFile(null);
    setShowEmojiPicker(false);

    try {
      await apiService.sendMessage(
        roomId,
        textToSend,
        currentUser.uid,
        currentUser.displayName,
        currentUser.photoURL,
        fileToUpload
      );
      scrollToBottom();
    } catch (err: any) {
      addToast(err.message || 'Failed to send message', 'error');
    }
  };

  // Insert Emoji
  const handleEmojiClick = (emoji: string) => {
    setMsgText(prev => prev + emoji);
  };

  // Attach Simulated File
  const triggerFileSelection = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (e.g. 5MB)
    if (file.size > 5 * 1024 * 1024) {
      addToast('File exceeds 5MB size limit', 'error');
      return;
    }

    // Simulate upload: create an object URL for local preview
    const objectUrl = URL.createObjectURL(file);
    setAttachedFile({
      name: file.name,
      url: objectUrl,
      type: file.type.startsWith('image/') ? 'image' : 'doc'
    });
    addToast('File attached successfully', 'success');
  };

  // Save Room updates
  const handleSaveRoomDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      addToast('Room name cannot be empty', 'error');
      return;
    }

    try {
      await apiService.editRoom(roomId, editName.trim(), editDesc.trim());
      addToast('Room details updated', 'success');
      setShowEditMode(false);
    } catch (err: any) {
      addToast(err.message || 'Failed to update room', 'error');
    }
  };

  // Delete Room
  const handleDeleteRoom = async () => {
    try {
      await apiService.deleteRoom(roomId);
      addToast('Room deleted successfully', 'info');
      onBackToLobby();
    } catch (err: any) {
      addToast(err.message || 'Failed to delete room', 'error');
    }
  };

  // Filters messages based on search query
  const filteredMessages = messages.filter(msg => 
    msg.text.toLowerCase().includes(searchMsgQuery.toLowerCase())
  );

  const formatTime = (timestamp: any) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  };

  const isRoomCreator = currentRoom?.createdBy === currentUser?.uid;

  return (
    <div style={styles.roomContainer} className="animate-fade-in">
      {/* 1. LEFT SIDEBAR */}
      <aside 
        style={{ 
          ...styles.sidebarLeft, 
          ...(showLeftSidebarMobile ? styles.sidebarLeftMobileOpen : {}) 
        }} 
        className="glass-panel"
      >
        <div style={styles.sidebarHeader}>
          <button onClick={onBackToLobby} style={styles.lobbyBtn} className="glass-btn">
            <ArrowLeft size={16} /> Lobby Hub
          </button>
          {showLeftSidebarMobile && (
            <button onClick={() => setShowLeftSidebarMobile(false)} style={styles.mobileCloseBtn}>
              <X size={18} />
            </button>
          )}
        </div>

        <div style={styles.sidebarTitleRow}>
          <span>Active Channels</span>
        </div>

        {/* Channels List */}
        <div style={styles.roomsList}>
          {rooms.map(room => (
            <button 
              key={room.id}
              onClick={() => {
                onSelectRoom(room.id);
                setShowLeftSidebarMobile(false);
              }}
              style={{
                ...styles.roomItemBtn,
                ...(room.id === roomId ? styles.roomItemActive : {})
              }}
              className="glass-btn-hover"
            >
              <span style={styles.hashtag}>#</span>
              <span style={styles.roomItemName}>{room.name}</span>
            </button>
          ))}
        </div>

        {/* User bar at bottom */}
        <div style={styles.sidebarFooter} className="glass-panel">
          <div style={styles.userBadge}>
            <span style={styles.userBadgeAvatar}>{currentUser?.photoURL}</span>
            <div style={styles.userBadgeInfo}>
              <div style={styles.userBadgeName}>{currentUser?.displayName}</div>
              <div style={styles.userBadgeStatus}>
                <span className="status-indicator status-online"></span>
                <span>Active</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. CENTER CHAT AREA */}
      <section style={styles.chatArea}>
        {/* Chat top nav */}
        <header style={styles.chatHeader} className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Mobile menu trigger */}
            <button 
              onClick={() => setShowLeftSidebarMobile(true)} 
              style={styles.mobileMenuBtn} 
              className="glass-btn"
            >
              <AlignJustify size={18} />
            </button>
            
            <div style={styles.chatRoomBranding}>
              <span style={styles.chatHashtag}>#</span>
              <h2 style={styles.chatRoomName}>{currentRoom?.name}</h2>
            </div>
          </div>

          <div style={styles.chatHeaderActions}>
            <button 
              onClick={() => setShowRightSidebarMobile(!showRightSidebarMobile)} 
              style={styles.mobileMenuBtn} 
              className="glass-btn"
            >
              <Info size={18} />
            </button>
          </div>
        </header>

        {/* Scrollable messages panel */}
        <div style={styles.messagePanel}>
          {filteredMessages.length > 0 ? (
            filteredMessages.map((msg, index) => {
              const isMe = msg.senderId === currentUser?.uid;
              return (
                <div 
                  key={msg.id || index} 
                  style={{
                    ...styles.messageRow,
                    ...(isMe ? { flexDirection: 'row-reverse' } : {})
                  }}
                  className="animate-fade-in-up"
                >
                  <span style={styles.messageAvatar}>{msg.senderAvatar || '👤'}</span>
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: isMe ? 'flex-end' : 'flex-start',
                    maxWidth: '70%' 
                  }}>
                    <div style={styles.messageSenderLine}>
                      <span style={styles.messageSenderName}>
                        {msg.senderName} 
                        {currentRoom?.createdBy === msg.senderId && (
                          <span style={styles.creatorTag}>Creator</span>
                        )}
                      </span>
                      <span style={styles.messageTime}>{formatTime(msg.createdAt)}</span>
                    </div>

                    <div 
                      style={{
                        ...styles.messageBubble,
                        ...(isMe ? styles.messageBubbleMe : styles.messageBubbleOther)
                      }}
                      className="glass-panel"
                    >
                      {msg.text}
                      
                      {/* Attached File layout */}
                      {msg.fileUrl && (
                        <div style={styles.msgAttachmentCard} className="glass-panel">
                          {msg.fileName?.match(/\.(jpeg|jpg|gif|png)$/i) || msg.fileUrl.startsWith('blob:') ? (
                            <img src={msg.fileUrl} alt="Attached visual" style={styles.msgAttachmentImage} />
                          ) : (
                            <div style={styles.msgAttachmentDoc}>
                              <FileText size={24} color="var(--primary)" />
                              <div style={styles.msgAttachmentDocDetails}>
                                <div style={styles.attachmentName}>{msg.fileName}</div>
                                <a href={msg.fileUrl} download={msg.fileName} style={styles.attachmentDownloadLink}>
                                  Download File
                                </a>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            /* Empty state message layout */
            <div style={styles.chatEmptyState}>
              <Sparkles size={36} color="var(--primary)" style={{ opacity: 0.5, marginBottom: '12px' }} />
              <h4>Welcome to # {currentRoom?.name}!</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '6px', textAlign: 'center' }}>
                {searchMsgQuery ? 'No messages matches your search filter.' : 'This is the start of this channel. Say hello to get started!'}
              </p>
            </div>
          )}

          {/* Typing users line */}
          {Object.keys(typingUsers).length > 0 && (
            <div style={styles.typingIndicatorRow}>
              <div className="typing-dots">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
              <span style={styles.typingText}>
                {Object.values(typingUsers)
                  .filter(tu => tu.isTyping)
                  .map(tu => tu.displayName)
                  .join(', ')}{' '}
                {Object.values(typingUsers).length === 1 ? 'is typing...' : 'are typing...'}
              </span>
            </div>
          )}

          <div ref={messageEndRef} />
        </div>

        {/* Bottom inputs Area */}
        <div style={styles.inputArea} className="glass-panel">
          {/* File preview */}
          {attachedFile && (
            <div style={styles.filePreviewBar} className="glass-panel animate-fade-in-up">
              {attachedFile.type === 'image' ? (
                <img src={attachedFile.url} alt="Upload preview" style={styles.previewImage} />
              ) : (
                <div style={styles.previewDocIcon}>
                  <FileText size={20} color="var(--primary)" />
                  <span style={styles.previewDocName}>{attachedFile.name}</span>
                </div>
              )}
              <button onClick={() => setAttachedFile(null)} style={styles.removePreviewBtn}>
                <X size={14} />
              </button>
            </div>
          )}

          <form onSubmit={handleSendMessage} style={styles.inputForm}>
            <button 
              type="button" 
              onClick={triggerFileSelection} 
              style={styles.inputActionBtn} 
              className="glass-btn tooltip"
              aria-label="Attach File"
            >
              <Paperclip size={18} />
              <span className="tooltiptext">Attach File</span>
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              style={{ display: 'none' }}
              accept="image/*,application/pdf,text/*" 
            />

            <input 
              type="text" 
              placeholder={`Send message to # ${currentRoom?.name || 'room'}`} 
              value={msgText}
              onChange={handleInputChange}
              style={styles.messageField}
              className="glass-input"
            />

            {/* Emoji toggle */}
            <div style={{ position: 'relative' }}>
              <button 
                type="button" 
                onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
                style={styles.inputActionBtn} 
                className="glass-btn tooltip"
                aria-label="Add Emoji"
              >
                <Smile size={18} />
                <span className="tooltiptext">Add Emoji</span>
              </button>
              
              {showEmojiPicker && (
                <div style={styles.emojiPickerBox} className="glass-panel animate-fade-in-up">
                  <div style={styles.emojiGrid}>
                    {POPULAR_EMOJIS.map(emoji => (
                      <button 
                        key={emoji} 
                        type="button" 
                        onClick={() => handleEmojiClick(emoji)} 
                        style={styles.emojiBtn}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button type="submit" className="glass-btn btn-primary" style={styles.sendBtn}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </section>

      {/* 3. RIGHT SIDEBAR */}
      <aside 
        style={{ 
          ...styles.sidebarRight, 
          ...(showRightSidebarMobile ? styles.sidebarRightMobileOpen : {}) 
        }} 
        className="glass-panel"
      >
        {/* About Room Header */}
        <div style={styles.rightSidebarSection}>
          <div style={styles.rightSectionHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info size={16} color="var(--primary)" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>About Room</h3>
            </div>
            {showRightSidebarMobile && (
              <button onClick={() => setShowRightSidebarMobile(false)} style={styles.mobileCloseBtn}>
                <X size={18} />
              </button>
            )}
          </div>
          
          {!showEditMode ? (
            <div style={styles.roomMetaCard} className="glass-panel">
              <h4 style={styles.metaRoomName}># {currentRoom?.name}</h4>
              <p style={styles.metaRoomDesc}>{currentRoom?.description || 'No description provided.'}</p>
              
              {isRoomCreator && (
                <div style={styles.creatorControls}>
                  <button onClick={() => setShowEditMode(true)} style={styles.metaActionBtn} className="glass-btn">
                    <Edit size={14} /> Edit details
                  </button>
                  <button onClick={() => setShowDeleteConfirm(true)} style={{ ...styles.metaActionBtn, color: 'var(--accent)' }} className="glass-btn">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Room settings edit form */
            <form onSubmit={handleSaveRoomDetails} style={styles.editRoomForm} className="glass-panel">
              <div style={styles.inputGroup}>
                <label style={styles.label}>Room Name</label>
                <input 
                  type="text" 
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  style={styles.modalInput}
                  className="glass-input"
                  required
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Description</label>
                <textarea 
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                  style={{ ...styles.modalInput, height: '70px', resize: 'none' }}
                  className="glass-input"
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" onClick={() => setShowEditMode(false)} style={{ flex: 1, padding: '6px 12px' }} className="glass-btn">
                  Cancel
                </button>
                <button type="submit" style={{ flex: 1, padding: '6px 12px' }} className="glass-btn btn-primary">
                  Save
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Message Filtering Search */}
        <div style={styles.rightSidebarSection}>
          <h3 style={styles.rightSectionTitle}>Search Messages</h3>
          <div style={styles.searchWrapper}>
            <Search size={16} style={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search chat history..." 
              value={searchMsgQuery}
              onChange={(e) => setSearchMsgQuery(e.target.value)}
              style={{ ...styles.searchInput, paddingLeft: '38px', borderRadius: '8px' }}
              className="glass-input"
            />
            {searchMsgQuery && (
              <button onClick={() => setSearchMsgQuery('')} style={styles.clearSearchBtn}>
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Members status list */}
        <div style={{ ...styles.rightSidebarSection, flex: 1, overflowY: 'auto' }}>
          <h3 style={styles.rightSectionTitle}>Active Members ({activeUsers.length})</h3>
          <div style={styles.membersList}>
            {activeUsers.map(user => (
              <div key={user.uid} style={styles.memberRow}>
                <div style={{ position: 'relative' }}>
                  <span style={styles.memberAvatar}>{user.photoURL || '👤'}</span>
                  <span 
                    style={{ 
                      ...styles.memberStatusBadge, 
                      ...(user.status === 'online' ? styles.statusOnline : styles.statusOffline) 
                    }}
                  ></span>
                </div>
                <div style={styles.memberInfo}>
                  <div style={styles.memberName}>{user.displayName}</div>
                  <div style={styles.memberRole}>
                    {currentRoom?.createdBy === user.uid ? 'Room Owner' : user.isGuest ? 'Guest' : 'Member'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* DELETE ROOM CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div style={styles.modalOverlay} className="animate-fade-in">
          <div style={styles.modalContent} className="glass-panel animate-fade-in-up">
            <div style={styles.modalHeader}>
              <h3 style={{ color: 'var(--accent)' }}>Delete Room?</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Are you sure you want to delete <strong># {currentRoom?.name}</strong>? This action is permanent and will delete all messages inside this channel.
            </p>
            <div style={styles.modalActions}>
              <button onClick={() => setShowDeleteConfirm(false)} style={styles.cancelBtn} className="glass-btn">
                Cancel
              </button>
              <button onClick={handleDeleteRoom} className="glass-btn btn-accent">
                Delete Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  roomContainer: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    overflow: 'hidden',
    position: 'relative',
  },
  // Sidebar Left
  sidebarLeft: {
    width: 'var(--sidebar-w)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid var(--glass-border)',
    borderRadius: 0,
    zIndex: 100,
  },
  sidebarHeader: {
    padding: '20px 16px',
    borderBottom: '1px solid var(--glass-border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lobbyBtn: {
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    gap: '6px',
    width: '100%',
  },
  sidebarTitleRow: {
    padding: '18px 20px 8px 20px',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--text-dark)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  roomsList: {
    flex: 1,
    padding: '8px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    overflowY: 'auto',
  },
  roomItemBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 12px',
    borderRadius: '8px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '0.9rem',
    transition: 'all 0.2s',
  },
  roomItemActive: {
    background: 'rgba(139, 92, 246, 0.15)',
    color: 'var(--text-main)',
    fontWeight: 700,
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
  },
  hashtag: {
    fontSize: '1.1rem',
    color: 'var(--text-dark)',
    fontWeight: 700,
  },
  roomItemName: {
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  sidebarFooter: {
    padding: '16px',
    borderTop: '1px solid var(--glass-border)',
    background: 'rgba(0,0,0,0.15)',
    borderRadius: 0,
  },
  userBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  userBadgeAvatar: {
    width: '36px',
    height: '36px',
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.1rem',
    border: '1px solid var(--glass-border)',
  },
  userBadgeInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  userBadgeName: {
    fontSize: '0.85rem',
    fontWeight: 700,
  },
  userBadgeStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    marginTop: '2px',
  },

  // Center Chat Pane
  chatArea: {
    flex: 1,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  chatHeader: {
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--glass-border)',
    borderRadius: 0,
  },
  chatRoomBranding: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  chatHashtag: {
    fontSize: '1.4rem',
    color: 'var(--primary)',
    fontWeight: 800,
  },
  chatRoomName: {
    fontSize: '1.1rem',
    fontWeight: 700,
    fontFamily: 'var(--font-display)',
  },
  chatHeaderActions: {
    display: 'flex',
    gap: '8px',
  },
  messagePanel: {
    flex: 1,
    padding: '24px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  messageRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
  },
  messageAvatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid var(--glass-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.1rem',
    flexShrink: 0,
  },
  messageSenderLine: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '8px',
    marginBottom: '4px',
  },
  messageSenderName: {
    fontSize: '0.85rem',
    fontWeight: 700,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  },
  creatorTag: {
    background: 'rgba(139,92,246,0.18)',
    border: '1px solid rgba(139,92,246,0.3)',
    color: 'var(--primary-hover)',
    fontSize: '0.65rem',
    padding: '1px 6px',
    borderRadius: '20px',
    fontWeight: 600,
  },
  messageTime: {
    fontSize: '0.72rem',
    color: 'var(--text-dark)',
  },
  messageBubble: {
    padding: '12px 16px',
    borderRadius: '16px',
    fontSize: '0.9rem',
    lineHeight: 1.45,
    wordBreak: 'break-word',
  },
  messageBubbleMe: {
    background: 'rgba(139, 92, 246, 0.25)',
    borderTopRightRadius: '2px',
    border: '1.5px solid rgba(139, 92, 246, 0.2)',
  },
  messageBubbleOther: {
    background: 'var(--glass-bg)',
    borderTopLeftRadius: '2px',
  },
  msgAttachmentCard: {
    marginTop: '10px',
    padding: '8px',
    borderRadius: 'var(--border-radius-sm)',
    background: 'rgba(0,0,0,0.2)',
    overflow: 'hidden',
  },
  msgAttachmentImage: {
    maxWidth: '100%',
    maxHeight: '200px',
    borderRadius: '6px',
    display: 'block',
  },
  msgAttachmentDoc: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '6px',
  },
  msgAttachmentDocDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  attachmentName: {
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  attachmentDownloadLink: {
    fontSize: '0.75rem',
    color: 'var(--secondary)',
    textDecoration: 'none',
  },
  chatEmptyState: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
  },
  typingIndicatorRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    paddingLeft: '12px',
  },
  typingText: {
    fontSize: '0.75rem',
    color: 'var(--text-dark)',
  },

  // Bottom Input area
  inputArea: {
    padding: '16px 24px',
    borderTop: '1px solid var(--glass-border)',
    borderRadius: 0,
    background: 'rgba(6, 4, 13, 0.8)',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  filePreviewBar: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    gap: '12px',
    position: 'relative',
    alignSelf: 'flex-start',
  },
  previewImage: {
    width: '40px',
    height: '40px',
    objectFit: 'cover',
    borderRadius: '4px',
  },
  previewDocIcon: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  previewDocName: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  removePreviewBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: 'none',
    color: 'var(--text-muted)',
    borderRadius: '50%',
    cursor: 'pointer',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputForm: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  inputActionBtn: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    padding: 0,
  },
  messageField: {
    flex: 1,
    borderRadius: '50px',
    padding: '12px 20px',
  },
  sendBtn: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    padding: 0,
  },
  emojiPickerBox: {
    position: 'absolute',
    bottom: '55px',
    right: '0',
    padding: '12px',
    borderRadius: 'var(--border-radius-md)',
    width: '200px',
    zIndex: 200,
    background: 'rgba(10, 8, 20, 0.95)',
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
  },
  emojiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '8px',
  },
  emojiBtn: {
    background: 'transparent',
    border: 'none',
    fontSize: '1.25rem',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    transition: 'background 0.2s',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Sidebar Right
  sidebarRight: {
    width: 'var(--right-sidebar-w)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid var(--glass-border)',
    borderRadius: 0,
    background: 'rgba(0,0,0,0.15)',
    padding: '24px 20px',
    gap: '24px',
    overflowY: 'auto',
  },
  rightSidebarSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  rightSectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rightSectionTitle: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: 'var(--text-dark)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  roomMetaCard: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  metaRoomName: {
    fontSize: '1rem',
    fontWeight: 700,
  },
  metaRoomDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    lineHeight: 1.4,
  },
  creatorControls: {
    display: 'flex',
    gap: '8px',
    marginTop: '6px',
  },
  metaActionBtn: {
    flex: 1,
    padding: '6px 0',
    fontSize: '0.75rem',
    gap: '4px',
  },
  editRoomForm: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  clearSearchBtn: {
    position: 'absolute',
    right: '12px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-dark)',
    cursor: 'pointer',
  },
  membersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '4px',
  },
  memberRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  memberAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid var(--glass-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem',
  },
  memberStatusBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    border: '1px solid var(--bg-main)',
  },
  memberInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  memberName: {
    fontSize: '0.82rem',
    fontWeight: 700,
  },
  memberRole: {
    fontSize: '0.7rem',
    color: 'var(--text-dark)',
    marginTop: '1px',
  },

  // Mobile navigation close trigger
  mobileCloseBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: 'none',
    color: 'var(--text-muted)',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  mobileMenuBtn: {
    display: 'none', // Overridden in mobile viewports
    width: '38px',
    height: '38px',
    padding: 0,
  },

  // Confirmation Overlays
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
    maxWidth: '440px',
    padding: '30px',
    borderRadius: 'var(--border-radius-lg)',
    boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
    border: '1px solid var(--glass-border-hover)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cancelBtn: {
    padding: '10px 20px',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '10px',
  },
  modalInput: {
    width: '100%',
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
};

// Add raw CSS string rules for mobile responsiveness overrides dynamically
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @media (max-width: 1024px) {
      aside[style*="sidebarRight"] {
        position: fixed !important;
        right: 0 !important;
        top: 0 !important;
        bottom: 0 !important;
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important;
        background: rgba(10, 8, 20, 0.98) !important;
        z-index: 150 !important;
        width: 300px !important;
        border-left: 1px solid var(--glass-border) !important;
      }
      
      /* Mobile Open state right */
      .sidebarRightMobileOpen {
        transform: translateX(0) !important;
      }
      
      button[style*="mobileMenuBtn"] {
        display: flex !important;
        justify-content: center;
        align-items: center;
      }
    }

    @media (max-width: 768px) {
      aside[style*="sidebarLeft"] {
        position: fixed !important;
        left: 0 !important;
        top: 0 !important;
        bottom: 0 !important;
        transform: translateX(-100%);
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important;
        background: rgba(10, 8, 20, 0.98) !important;
        z-index: 150 !important;
        width: 280px !important;
      }
      
      /* Mobile Open state left */
      .sidebarLeftMobileOpen {
        transform: translateX(0) !important;
      }
    }
  `;
  document.head.appendChild(style);
}
export default ChatRoom;
