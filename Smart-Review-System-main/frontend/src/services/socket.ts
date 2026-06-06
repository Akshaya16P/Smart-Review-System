import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

export interface ChatMessage {
  id: string;
  team_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  message: string;
  timestamp: string;
}

export interface NotificationData {
  _id: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | 'success';
  is_read: boolean;
  link?: string;
  created_at: string;
}

interface AuthStorage {
  state?: {
    accessToken?: string;
  };
}

class SocketService {
  private socket: Socket | null = null;
  private currentToken: string | null = null;

  private resolveToken() {
    try {
      const stored = localStorage.getItem('auth-storage');
      if (!stored) return null;
      const parsed = JSON.parse(stored) as AuthStorage;
      return parsed.state?.accessToken || null;
    } catch {
      return null;
    }
  }

  connect() {
    const token = this.resolveToken();
    
    if (this.socket && this.currentToken === token) {
      return this.socket;
    }

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }

    this.currentToken = token;
    
    this.socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      auth: token ? { token } : undefined,
    });

    return this.socket;
  }

  joinTeam(teamId: string | number) {
    if (!teamId) return;
    this.connect()?.emit('team:join', String(teamId));
  }

  onMessage(callback: (data: ChatMessage) => void) {
    this.connect()?.on('chat:message', callback);
  }

  onNotification(callback: (data: NotificationData) => void) {
    this.connect()?.on('notification:new', callback);
  }

  onProjectUpdate(callback: (data: Record<string, unknown>) => void) {
    this.connect()?.on('project:updated', callback);
    this.connect()?.on('project:status_updated', callback);
  }

  removeMessageListener(callback: (data: ChatMessage) => void) {
    this.socket?.off('chat:message', callback);
  }

  removeNotificationListener(callback: (data: NotificationData) => void) {
    this.socket?.off('notification:new', callback);
  }

  removeProjectListener(callback: (data: Record<string, unknown>) => void) {
    this.socket?.off('project:updated', callback);
    this.socket?.off('project:status_updated', callback);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.currentToken = null;
    }
  }
}

export const socketService = new SocketService();
