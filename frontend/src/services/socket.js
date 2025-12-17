import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket?.connected) {
      return this.socket;
    }

    const socketUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
    
    this.socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.setupEventListeners();
    
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  setupEventListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
      this.emitEvent('socket:connected', { socketId: this.socket.id });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.emitEvent('socket:disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.emitEvent('socket:error', { error: error.message });
    });

    // Custom application events
    this.socket.on('notification', (data) => {
      this.handleNotification(data);
    });

    this.socket.on('message', (data) => {
      this.handleMessage(data);
    });

    this.socket.on('property:view', (data) => {
      this.handlePropertyView(data);
    });

    this.socket.on('property:contact', (data) => {
      this.handlePropertyContact(data);
    });

    this.socket.on('admin:alert', (data) => {
      this.handleAdminAlert(data);
    });

    this.socket.on('subscription:update', (data) => {
      this.handleSubscriptionUpdate(data);
    });
  }

  // Event handling methods
  handleNotification(data) {
    console.log('New notification:', data);
    this.emitEvent('notification:new', data);
    
    // Show browser notification if permitted
    if (Notification.permission === 'granted' && data.title) {
      new Notification(data.title, {
        body: data.message,
        icon: '/logo.png',
      });
    }
  }

  handleMessage(data) {
    console.log('New message:', data);
    this.emitEvent('message:new', data);
    
    // Play notification sound
    this.playNotificationSound();
  }

  handlePropertyView(data) {
    console.log('Property viewed:', data);
    this.emitEvent('property:viewed', data);
  }

  handlePropertyContact(data) {
    console.log('Property contacted:', data);
    this.emitEvent('property:contacted', data);
  }

  handleAdminAlert(data) {
    console.log('Admin alert:', data);
    this.emitEvent('admin:alert', data);
  }

  handleSubscriptionUpdate(data) {
    console.log('Subscription update:', data);
    this.emitEvent('subscription:updated', data);
  }

  // Emit methods
  joinUserRoom(userId) {
    if (this.socket?.connected) {
      this.socket.emit('join', userId);
    }
  }

  joinAdminRoom() {
    if (this.socket?.connected) {
      this.socket.emit('join-admin');
    }
  }

  trackPropertyView(propertyId) {
    if (this.socket?.connected) {
      this.socket.emit('property-view', propertyId);
    }
  }

  sendMessage(to, message) {
    if (this.socket?.connected) {
      this.socket.emit('new-message', { to, message });
    }
  }

  sendNotification(userId, notification) {
    if (this.socket?.connected) {
      this.socket.emit('send-notification', { userId, notification });
    }
  }

  // Listener management
  addListener(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  removeListener(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
      if (this.listeners.get(event).size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  emitEvent(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} listener:`, error);
        }
      });
    }
  }

  // Utility methods
  playNotificationSound() {
    const audio = new Audio('/notification.mp3');
    audio.volume = 0.3;
    audio.play().catch(console.error);
  }

  requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        console.log('Notification permission:', permission);
      });
    }
  }

  // Connection status
  isConnected() {
    return this.socket?.connected || false;
  }

  getSocketId() {
    return this.socket?.id || null;
  }

  // Reconnection
  reconnect() {
    if (this.socket && !this.socket.connected) {
      this.socket.connect();
    }
  }
}

// Create singleton instance
const socketService = new SocketService();

// Export hook for React components
export const useSocket = () => {
  return socketService;
};

// Export for direct use
export default socketService;