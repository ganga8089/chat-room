import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  Timestamp,
  increment
} from 'firebase/firestore';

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
  createdAt: any; // Timestamp or number
  membersCount: number;
}

export interface MessageType {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  createdAt: any; // Timestamp or number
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
  CONFIG: `${STORAGE_PREFIX}firebase_config`,
  ROOMS: `${STORAGE_PREFIX}rooms`,
  MESSAGES: `${STORAGE_PREFIX}messages_`,
  USERS: `${STORAGE_PREFIX}users`,
  USER: `${STORAGE_PREFIX}current_user`,
};

// Check if we have manual configuration
const getStoredConfig = () => {
  try {
    const stored = localStorage.getItem(KEYS.CONFIG);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    console.error('Error reading Firebase config from localStorage:', e);
  }
  return null;
};

// Fallback checking env
const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const hasEnvConfig = !!envConfig.apiKey && !!envConfig.projectId;
const activeFirebaseConfig = getStoredConfig() || (hasEnvConfig ? envConfig : null);

export let isSimulationMode = !activeFirebaseConfig;
export let auth: any = null;
export let db: any = null;

if (!isSimulationMode) {
  try {
    const app = getApps().length === 0 ? initializeApp(activeFirebaseConfig!) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (err) {
    console.error("Firebase failed to initialize. Falling back to Simulation Mode.", err);
    isSimulationMode = true;
  }
}

// --- SIMULATION DATABASE STATE ---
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

// Listeners tracking for Simulation
const roomListeners: any[] = [];
const messageListeners: { [roomId: string]: any[] } = {};
const typingListeners: { [roomId: string]: any[] } = {};
const activeUserListeners: any[] = [];

// Helper to notify listeners
const triggerRoomListeners = () => {
  const rooms = getMockRooms();
  roomListeners.forEach(cb => cb(rooms));
};

const triggerMessageListeners = (roomId: string) => {
  const msgs = getMockMessages(roomId);
  if (messageListeners[roomId]) {
    messageListeners[roomId].forEach(cb => cb(msgs));
  }
};

const typingStates: { [roomId: string]: TypingState } = {};
const triggerTypingListeners = (roomId: string) => {
  const state = typingStates[roomId] || {};
  if (typingListeners[roomId]) {
    typingListeners[roomId].forEach(cb => cb(state));
  }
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

const triggerUserListeners = () => {
  const users = getMockUsers();
  activeUserListeners.forEach(cb => cb(users));
};

// Simulation activity loop (Simulates mock typing and messaging when a user is in a room)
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
    // 30% chance to simulate a mock user typing & messaging
    if (Math.random() < 0.35) {
      const idx = Math.floor(Math.random() * botNames.length);
      const botId = botIds[idx];
      const botName = botNames[idx];
      const botAvatar = botAvatars[idx];
      
      // 1. Set Typing to true
      if (!typingStates[roomId]) typingStates[roomId] = {};
      typingStates[roomId][botId] = { isTyping: true, displayName: botName };
      triggerTypingListeners(roomId);
      
      // 2. Send message after 2.5 seconds, then set typing to false
      setTimeout(() => {
        if (!typingStates[roomId]) return;
        delete typingStates[roomId][botId];
        triggerTypingListeners(roomId);
        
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
        triggerMessageListeners(roomId);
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

export const getFirebaseConfig = () => activeFirebaseConfig;

export const updateFirebaseConfig = (config: any) => {
  if (config) {
    localStorage.setItem(KEYS.CONFIG, JSON.stringify(config));
  } else {
    localStorage.removeItem(KEYS.CONFIG);
  }
  // Reload page to apply changes
  window.location.reload();
};

export const apiService = {
  // Authentication
  onAuthChanged: (callback: (user: AppUser | null) => void) => {
    if (isSimulationMode) {
      const stored = localStorage.getItem(KEYS.USER);
      if (stored) {
        callback(JSON.parse(stored));
      } else {
        callback(null);
      }
      // Return unsubscribing function
      return () => {};
    } else {
      return onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
        if (fbUser) {
          const user: AppUser = {
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'Anonymous User',
            email: fbUser.email || undefined,
            photoURL: fbUser.photoURL || '👤',
            isGuest: fbUser.isAnonymous,
            status: 'online'
          };
          // Write status to users table
          try {
            await setDoc(doc(db, 'users', user.uid), user, { merge: true });
          } catch (e) {
            console.error("Error setting user status:", e);
          }
          callback(user);
        } else {
          callback(null);
        }
      });
    }
  },

  signUp: async (email: string, pass: string, name: string, avatar: string = '👤') => {
    if (isSimulationMode) {
      const newUser: AppUser = {
        uid: 'user_' + Math.random().toString(36).substr(2, 9),
        displayName: name,
        email: email,
        photoURL: avatar,
        status: 'online'
      };
      // Save locally
      localStorage.setItem(KEYS.USER, JSON.stringify(newUser));
      
      const users = getMockUsers();
      users.push(newUser);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      triggerUserListeners();
      
      return newUser;
    } else {
      const credential = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(credential.user, {
        displayName: name,
        photoURL: avatar
      });
      const user: AppUser = {
        uid: credential.user.uid,
        displayName: name,
        email: email,
        photoURL: avatar,
        status: 'online'
      };
      await setDoc(doc(db, 'users', user.uid), user);
      return user;
    }
  },

  signIn: async (email: string, pass: string) => {
    if (isSimulationMode) {
      const users = getMockUsers();
      const matched = users.find(u => u.email === email);
      if (!matched) {
        throw new Error("No account found with this email (Simulation Mode). Please sign up!");
      }
      const loggedUser = { ...matched, status: 'online' as const };
      localStorage.setItem(KEYS.USER, JSON.stringify(loggedUser));
      return loggedUser;
    } else {
      const credential = await signInWithEmailAndPassword(auth, email, pass);
      const user: AppUser = {
        uid: credential.user.uid,
        displayName: credential.user.displayName || 'User',
        email: credential.user.email || undefined,
        photoURL: credential.user.photoURL || '👤',
        status: 'online'
      };
      return user;
    }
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

    if (isSimulationMode) {
      localStorage.setItem(KEYS.USER, JSON.stringify(guestUser));
      const users = getMockUsers();
      users.push(guestUser);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      triggerUserListeners();
      return guestUser;
    } else {
      // Firebase anonymous sign-in or manual creation in database
      // For true guest access, we use signInAnonymously:
      const { signInAnonymously } = await import('firebase/auth');
      const credential = await signInAnonymously(auth);
      await updateProfile(credential.user, {
        displayName: guestUser.displayName,
        photoURL: guestUser.photoURL
      });
      await setDoc(doc(db, 'users', credential.user.uid), guestUser);
      return guestUser;
    }
  },

  signOut: async (uid?: string) => {
    if (isSimulationMode) {
      if (uid) {
        const users = getMockUsers();
        const updated = users.map(u => u.uid === uid ? { ...u, status: 'offline' as const } : u);
        localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
      }
      localStorage.removeItem(KEYS.USER);
      stopMockActivity();
      return;
    } else {
      if (uid) {
        try {
          await updateDoc(doc(db, 'users', uid), { status: 'offline' });
        } catch (e) {
          console.error("Error setting user status to offline:", e);
        }
      }
      await signOut(auth);
    }
  },

  // Users Status
  setUserStatus: async (uid: string, status: 'online' | 'offline', photoURL?: string, displayName?: string) => {
    if (isSimulationMode) {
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
      triggerUserListeners();
    } else {
      const userRef = doc(db, 'users', uid);
      const updates: any = { status, lastSeen: serverTimestamp() };
      if (photoURL) updates.photoURL = photoURL;
      if (displayName) updates.displayName = displayName;
      await updateDoc(userRef, updates);
    }
  },

  listenActiveUsers: (callback: (users: AppUser[]) => void) => {
    if (isSimulationMode) {
      activeUserListeners.push(callback);
      callback(getMockUsers());
      return () => {
        const idx = activeUserListeners.indexOf(callback);
        if (idx !== -1) activeUserListeners.splice(idx, 1);
      };
    } else {
      const q = query(collection(db, 'users'));
      return onSnapshot(q, (snapshot) => {
        const users: AppUser[] = [];
        snapshot.forEach((doc) => {
          users.push(doc.data() as AppUser);
        });
        callback(users);
      });
    }
  },

  // Rooms Management
  listenRooms: (callback: (rooms: ChatRoomType[]) => void) => {
    if (isSimulationMode) {
      roomListeners.push(callback);
      callback(getMockRooms());
      return () => {
        const idx = roomListeners.indexOf(callback);
        if (idx !== -1) roomListeners.splice(idx, 1);
      };
    } else {
      const q = query(collection(db, 'rooms'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const rooms: ChatRoomType[] = [];
        snapshot.forEach((doc) => {
          rooms.push({ id: doc.id, ...doc.data() } as ChatRoomType);
        });
        callback(rooms);
      });
    }
  },

  createRoom: async (name: string, description: string, creatorId: string, creatorName: string) => {
    if (isSimulationMode) {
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
      triggerRoomListeners();
      return newRoom;
    } else {
      const docRef = await addDoc(collection(db, 'rooms'), {
        name,
        description,
        createdBy: creatorId,
        creatorName,
        createdAt: serverTimestamp(),
        membersCount: 1
      });
      return {
        id: docRef.id,
        name,
        description,
        createdBy: creatorId,
        creatorName,
        createdAt: new Date(),
        membersCount: 1
      };
    }
  },

  editRoom: async (roomId: string, name: string, description: string) => {
    if (isSimulationMode) {
      const rooms = getMockRooms();
      const updated = rooms.map(r => r.id === roomId ? { ...r, name, description } : r);
      localStorage.setItem(KEYS.ROOMS, JSON.stringify(updated));
      triggerRoomListeners();
    } else {
      const roomRef = doc(db, 'rooms', roomId);
      await updateDoc(roomRef, { name, description });
    }
  },

  deleteRoom: async (roomId: string) => {
    if (isSimulationMode) {
      const rooms = getMockRooms();
      const filtered = rooms.filter(r => r.id !== roomId);
      localStorage.setItem(KEYS.ROOMS, JSON.stringify(filtered));
      localStorage.removeItem(KEYS.MESSAGES + roomId);
      triggerRoomListeners();
    } else {
      await deleteDoc(doc(db, 'rooms', roomId));
      // In production, we'd also delete the message subcollections, but in Firestore client SDK we delete files room-by-room.
    }
  },

  // Messaging Management
  listenMessages: (roomId: string, callback: (messages: MessageType[]) => void) => {
    if (isSimulationMode) {
      if (!messageListeners[roomId]) messageListeners[roomId] = [];
      messageListeners[roomId].push(callback);
      callback(getMockMessages(roomId));
      startMockActivity(roomId);
      return () => {
        stopMockActivity();
        const idx = messageListeners[roomId]?.indexOf(callback) ?? -1;
        if (idx !== -1) messageListeners[roomId].splice(idx, 1);
      };
    } else {
      const q = query(
        collection(db, 'rooms', roomId, 'messages'), 
        orderBy('createdAt', 'asc')
      );
      return onSnapshot(q, (snapshot) => {
        const messages: MessageType[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          messages.push({
            id: doc.id,
            text: data.text,
            senderId: data.senderId,
            senderName: data.senderName,
            senderAvatar: data.senderAvatar,
            createdAt: data.createdAt ? (data.createdAt as Timestamp).toMillis() : Date.now(),
            fileUrl: data.fileUrl,
            fileName: data.fileName
          });
        });
        callback(messages);
      });
    }
  },

  sendMessage: async (
    roomId: string, 
    text: string, 
    senderId: string, 
    senderName: string, 
    senderAvatar: string, 
    file?: { name: string; url: string }
  ) => {
    if (isSimulationMode) {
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
      triggerMessageListeners(roomId);
      return newMsg;
    } else {
      const roomRef = doc(db, 'rooms', roomId);
      await addDoc(collection(roomRef, 'messages'), {
        text,
        senderId,
        senderName,
        senderAvatar,
        createdAt: serverTimestamp(),
        ...(file && { fileUrl: file.url, fileName: file.name })
      });
      // Optionally update message count
      await updateDoc(roomRef, { membersCount: increment(0) }); // placeholder increment
    }
  },

  // Typing State
  listenTyping: (roomId: string, callback: (state: TypingState) => void) => {
    if (isSimulationMode) {
      if (!typingListeners[roomId]) typingListeners[roomId] = [];
      typingListeners[roomId].push(callback);
      callback(typingStates[roomId] || {});
      return () => {
        const idx = typingListeners[roomId]?.indexOf(callback) ?? -1;
        if (idx !== -1) typingListeners[roomId].splice(idx, 1);
      };
    } else {
      const docRef = doc(db, 'rooms', roomId, 'typing', 'status');
      return onSnapshot(docRef, (snapshot) => {
        if (snapshot.exists()) {
          callback(snapshot.data() as TypingState);
        } else {
          callback({});
        }
      });
    }
  },

  setTyping: async (roomId: string, userId: string, userName: string, isTyping: boolean) => {
    if (isSimulationMode) {
      if (!typingStates[roomId]) typingStates[roomId] = {};
      if (isTyping) {
        typingStates[roomId][userId] = { isTyping: true, displayName: userName };
      } else {
        delete typingStates[roomId][userId];
      }
      triggerTypingListeners(roomId);
    } else {
      const docRef = doc(db, 'rooms', roomId, 'typing', 'status');
      await setDoc(docRef, {
        [userId]: { isTyping, displayName: userName }
      }, { merge: true });
    }
  }
};
