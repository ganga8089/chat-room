export interface AppUser {
  uid: string;
  displayName: string;
  email?: string;
  photoURL: string;
  isGuest?: boolean;
  status: 'online' | 'offline';
}

export interface ChatRoomType {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  creatorName: string;
  createdAt: number;
  membersCount: number;
}

export interface MessageType {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  createdAt: number;
  fileUrl?: string;
  fileName?: string;
}

export interface TypingState {
  [userId: string]: {
    isTyping: boolean;
    displayName: string;
  };
}

// Local Storage keys for simulation
const STORAGE_PREFIX = 'connecthub_';
const KEYS = {
  ROOMS: `${STORAGE_PREFIX}rooms`,
  MESSAGES: `${STORAGE_PREFIX}messages_`,
  USERS: `${STORAGE_PREFIX}users`,
  USER: `${STORAGE_PREFIX}current_user`,
};

// Export dummy elements to prevent import breaks
export const isSimulationMode = false;
export const auth: any = null;
export const db: any = null;

export const getFirebaseConfig = () => null;
export const updateFirebaseConfig = (_config: any) => {};

// --- LOCAL DATA INITIALIZERS ---
const getMockRooms = (): ChatRoomType[] => {
  const stored = localStorage.getItem(KEYS.ROOMS);
  if (stored) return JSON.parse(stored);
  
  const defaultRooms: ChatRoomType[] = [
    {
      id: 'general',
      name: 'General Lounge',
      description: 'The main lobby for everyone to hangout, share memes, and chat about anything!',
      createdBy: 'system',
      creatorName: 'ConnectHub Team',
      createdAt: Date.now() - 86400000 * 5,
      membersCount: 12
    },
    {
      id: 'tech-talk',
      name: 'Tech & Code',
      description: 'Talk programming, frameworks, developer tools, and cutting edge tech trends.',
      createdBy: 'system',
      creatorName: 'ConnectHub Team',
      createdAt: Date.now() - 86400000 * 3,
      membersCount: 8
    },
    {
      id: 'gaming-zone',
      name: 'Gaming Zone',
      description: 'Find team members, discuss strategy, and host weekly custom tournaments.',
      createdBy: 'system',
      creatorName: 'ConnectHub Team',
      createdAt: Date.now() - 86400000 * 2,
      membersCount: 15
    }
  ];
  localStorage.setItem(KEYS.ROOMS, JSON.stringify(defaultRooms));
  return defaultRooms;
};

const getMockMessages = (roomId: string): MessageType[] => {
  const stored = localStorage.getItem(KEYS.MESSAGES + roomId);
  if (stored) return JSON.parse(stored);

  // Default mock conversations
  let defaults: MessageType[] = [];
  if (roomId === 'general') {
    defaults = [
      {
        id: 'm1',
        text: 'Welcome to ConnectHub! This is the General Lounge.',
        senderId: 'system',
        senderName: 'ConnectHub BOT',
        senderAvatar: '🤖',
        createdAt: Date.now() - 3600000 * 3
      },
      {
        id: 'm2',
        text: 'Hey everyone, super excited to test out this premium design! The glassmorphism is beautiful.',
        senderId: 'user_nova',
        senderName: 'Nova',
        senderAvatar: '✨',
        createdAt: Date.now() - 3600000 * 2
      },
      {
        id: 'm3',
        text: 'Agreed! The transitions feel extremely smooth. Glad to be here!',
        senderId: 'user_aero',
        senderName: 'Aero',
        senderAvatar: '💨',
        createdAt: Date.now() - 3600000
      }
    ];
  } else if (roomId === 'tech-talk') {
    defaults = [
      {
        id: 'mt1',
        text: 'Are you guys using React 19 or standard React 18 for new projects?',
        senderId: 'user_nova',
        senderName: 'Nova',
        senderAvatar: '✨',
        createdAt: Date.now() - 3600000 * 4
      },
      {
        id: 'mt2',
        text: 'We are on React 18 with Vite. Vite makes startup instant, combined with CSS variables for custom styling.',
        senderId: 'user_pulse',
        senderName: 'Pulse',
        senderAvatar: '⚡',
        createdAt: Date.now() - 3600000 * 2
      }
    ];
  }

  localStorage.setItem(KEYS.MESSAGES + roomId, JSON.stringify(defaults));
  return defaults;
};

const simulatedUsers: AppUser[] = [
  { uid: 'user_nova', displayName: 'Nova', photoURL: '✨', status: 'online' },
  { uid: 'user_aero', displayName: 'Aero', photoURL: '💨', status: 'online' },
  { uid: 'user_pulse', displayName: 'Pulse', photoURL: '⚡', status: 'online' },
  { uid: 'user_nebula', displayName: 'Nebula', photoURL: '🌌', status: 'offline' }
];

const getMockUsers = (): AppUser[] => {
  const stored = localStorage.getItem(KEYS.USERS);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(KEYS.USERS, JSON.stringify(simulatedUsers));
  return simulatedUsers;
};

// --- CUSTOM IN-MEMORY EVENT BUS FOR REAL-TIME NOTIFICATIONS ---
class ChatEventBus extends EventTarget {
  notify(type: string, detail?: any) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }
}
const eventBus = new ChatEventBus();

// Listen to local storage changes to sync across multiple tabs
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key) return;
    if (e.key === KEYS.ROOMS) {
      eventBus.notify('rooms_changed', getMockRooms());
    } else if (e.key.startsWith(KEYS.MESSAGES)) {
      const roomId = e.key.replace(KEYS.MESSAGES, '');
      eventBus.notify(`messages_changed_${roomId}`, getMockMessages(roomId));
    } else if (e.key === KEYS.USERS) {
      eventBus.notify('users_changed', getMockUsers());
    } else if (e.key === KEYS.USER) {
      eventBus.notify('auth_changed', e.newValue ? JSON.parse(e.newValue) : null);
    }
  });
}

// Typing state mapping
const typingStates: { [roomId: string]: TypingState } = {};

// Simulation activity loop
let simulationInterval: any = null;
const startMockActivity = (roomId: string) => {
  if (simulationInterval) clearInterval(simulationInterval);
  
  const botNames = ['Nova', 'Aero', 'Pulse'];
  const botAvatars = ['✨', '💨', '⚡'];
  const botIds = ['user_nova', 'user_aero', 'user_pulse'];
  
  const mockPhrases = [
    'That makes total sense, I love the UI gradients!',
    'Has anyone tried implementing WebSockets with a similar theme?',
    'I am working on the dark mode toggle, it works flawlessly!',
    'Let me know if we are scheduling a voice hang out soon.',
    'Just created another test room. ConnectHub is super fast!',
    'Check out this cool gradient combination: #8b5cf6 -> #06b6d4.',
  ];

  simulationInterval = setInterval(() => {
    if (Math.random() < 0.35) {
      const idx = Math.floor(Math.random() * botNames.length);
      const botId = botIds[idx];
      const botName = botNames[idx];
      const botAvatar = botAvatars[idx];
      
      // 1. Set Typing to true
      if (!typingStates[roomId]) typingStates[roomId] = {};
      typingStates[roomId][botId] = { isTyping: true, displayName: botName };
      eventBus.notify(`typing_changed_${roomId}`, typingStates[roomId]);
      
      // 2. Send message after 2.5 seconds
      setTimeout(() => {
        if (!typingStates[roomId]) return;
        delete typingStates[roomId][botId];
        eventBus.notify(`typing_changed_${roomId}`, typingStates[roomId]);
        
        const phrase = mockPhrases[Math.floor(Math.random() * mockPhrases.length)];
        const newMsg: MessageType = {
          id: 'sim_' + Math.random().toString(36).substr(2, 9),
          text: phrase,
          senderId: botId,
          senderName: botName,
          senderAvatar: botAvatar,
          createdAt: Date.now()
        };
        
        const msgs = getMockMessages(roomId);
        msgs.push(newMsg);
        localStorage.setItem(KEYS.MESSAGES + roomId, JSON.stringify(msgs));
        eventBus.notify(`messages_changed_${roomId}`, msgs);
      }, 2500);
    }
  }, 10000); // Check every 10s
};

const stopMockActivity = () => {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
};


// --- API SERVICE IMPLEMENTATION ---
export const apiService = {
  // Authentication
  onAuthChanged: (callback: (user: AppUser | null) => void) => {
    const triggerCallback = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      callback(detail);
    };

    // Trigger initial load
    const stored = localStorage.getItem(KEYS.USER);
    callback(stored ? JSON.parse(stored) : null);

    eventBus.addEventListener('auth_changed', triggerCallback);
    return () => {
      eventBus.removeEventListener('auth_changed', triggerCallback);
    };
  },

  signUp: async (_email: string, _pass: string, name: string, avatar: string = '👤') => {
    const newUser: AppUser = {
      uid: 'user_' + Math.random().toString(36).substr(2, 9),
      displayName: name,
      photoURL: avatar,
      status: 'online'
    };
    
    localStorage.setItem(KEYS.USER, JSON.stringify(newUser));
    
    const users = getMockUsers();
    users.push(newUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    
    eventBus.notify('auth_changed', newUser);
    eventBus.notify('users_changed', users);
    return newUser;
  },

  signIn: async (email: string, _pass: string) => {
    const users = getMockUsers();
    const matched = users.find(u => u.email === email);
    if (!matched) {
      // Fallback: create matching display user
      const name = email.split('@')[0];
      return apiService.signUp(email, 'password', name, '👤');
    }
    const loggedUser = { ...matched, status: 'online' as const };
    localStorage.setItem(KEYS.USER, JSON.stringify(loggedUser));
    
    eventBus.notify('auth_changed', loggedUser);
    return loggedUser;
  },

  signInGuest: async (name: string, avatar: string) => {
    const guestId = 'guest_' + Math.random().toString(36).substr(2, 9);
    const guestUser: AppUser = {
      uid: guestId,
      displayName: name + ' (Guest)',
      photoURL: avatar,
      isGuest: true,
      status: 'online'
    };

    localStorage.setItem(KEYS.USER, JSON.stringify(guestUser));
    
    const users = getMockUsers();
    users.push(guestUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    
    eventBus.notify('auth_changed', guestUser);
    eventBus.notify('users_changed', users);
    return guestUser;
  },

  signOut: async (uid?: string) => {
    if (uid) {
      const users = getMockUsers();
      const updated = users.map(u => u.uid === uid ? { ...u, status: 'offline' as const } : u);
      localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
      eventBus.notify('users_changed', updated);
    }
    localStorage.removeItem(KEYS.USER);
    eventBus.notify('auth_changed', null);
    stopMockActivity();
  },

  // Users Status
  setUserStatus: async (uid: string, status: 'online' | 'offline', photoURL?: string, displayName?: string) => {
    const users = getMockUsers();
    const updated = users.map(u => {
      if (u.uid === uid) {
        return { 
          ...u, 
          status, 
          ...(photoURL && { photoURL }), 
          ...(displayName && { displayName }) 
        };
      }
      return u;
    });
    localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
    eventBus.notify('users_changed', updated);
  },

  listenActiveUsers: (callback: (users: AppUser[]) => void) => {
    const triggerCallback = (e: Event) => {
      callback((e as CustomEvent).detail);
    };

    callback(getMockUsers());
    eventBus.addEventListener('users_changed', triggerCallback);
    
    return () => {
      eventBus.removeEventListener('users_changed', triggerCallback);
    };
  },

  // Rooms Management
  listenRooms: (callback: (rooms: ChatRoomType[]) => void) => {
    const triggerCallback = (e: Event) => {
      callback((e as CustomEvent).detail);
    };

    callback(getMockRooms());
    eventBus.addEventListener('rooms_changed', triggerCallback);

    return () => {
      eventBus.removeEventListener('rooms_changed', triggerCallback);
    };
  },

  createRoom: async (name: string, description: string, creatorId: string, creatorName: string) => {
    const newRoom: ChatRoomType = {
      id: 'room_' + Math.random().toString(36).substr(2, 9),
      name,
      description,
      createdBy: creatorId,
      creatorName,
      createdAt: Date.now(),
      membersCount: 1
    };
    const rooms = getMockRooms();
    rooms.unshift(newRoom);
    localStorage.setItem(KEYS.ROOMS, JSON.stringify(rooms));
    
    eventBus.notify('rooms_changed', rooms);
    return newRoom;
  },

  editRoom: async (roomId: string, name: string, description: string) => {
    const rooms = getMockRooms();
    const updated = rooms.map(r => r.id === roomId ? { ...r, name, description } : r);
    localStorage.setItem(KEYS.ROOMS, JSON.stringify(updated));
    
    eventBus.notify('rooms_changed', updated);
  },

  deleteRoom: async (roomId: string) => {
    const rooms = getMockRooms();
    const filtered = rooms.filter(r => r.id !== roomId);
    localStorage.setItem(KEYS.ROOMS, JSON.stringify(filtered));
    localStorage.removeItem(KEYS.MESSAGES + roomId);
    
    eventBus.notify('rooms_changed', filtered);
  },

  // Messaging Management
  listenMessages: (roomId: string, callback: (messages: MessageType[]) => void) => {
    const triggerCallback = (e: Event) => {
      callback((e as CustomEvent).detail);
    };

    callback(getMockMessages(roomId));
    eventBus.addEventListener(`messages_changed_${roomId}`, triggerCallback);
    startMockActivity(roomId);

    return () => {
      stopMockActivity();
      eventBus.removeEventListener(`messages_changed_${roomId}`, triggerCallback);
    };
  },

  sendMessage: async (
    roomId: string, 
    text: string, 
    senderId: string, 
    senderName: string, 
    senderAvatar: string, 
    file?: { name: string; url: string }
  ) => {
    const newMsg: MessageType = {
      id: 'msg_' + Math.random().toString(36).substr(2, 9),
      text,
      senderId,
      senderName,
      senderAvatar,
      createdAt: Date.now(),
      ...(file && { fileUrl: file.url, fileName: file.name })
    };
    
    const msgs = getMockMessages(roomId);
    msgs.push(newMsg);
    localStorage.setItem(KEYS.MESSAGES + roomId, JSON.stringify(msgs));
    
    eventBus.notify(`messages_changed_${roomId}`, msgs);
    return newMsg;
  },

  // Typing State
  listenTyping: (roomId: string, callback: (state: TypingState) => void) => {
    const triggerCallback = (e: Event) => {
      callback((e as CustomEvent).detail);
    };

    callback(typingStates[roomId] || {});
    eventBus.addEventListener(`typing_changed_${roomId}`, triggerCallback);

    return () => {
      eventBus.removeEventListener(`typing_changed_${roomId}`, triggerCallback);
    };
  },

  setTyping: async (roomId: string, userId: string, userName: string, isTyping: boolean) => {
    if (!typingStates[roomId]) typingStates[roomId] = {};
    if (isTyping) {
      typingStates[roomId][userId] = { isTyping: true, displayName: userName };
    } else {
      delete typingStates[roomId][userId];
    }
    eventBus.notify(`typing_changed_${roomId}`, typingStates[roomId]);
  }
};
export default apiService;
