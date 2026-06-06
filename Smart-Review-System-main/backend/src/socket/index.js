import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt.js';
import User from '../models/user-model.js';

/**
 * Socket.io Setup
 * Handles real-time communication
 */
export const setupSocket = (io) => {
  // Middleware for authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      const decoded = verifyAccessToken(token);
      if (!decoded || !decoded.id) {
        return next(new Error('Authentication error: Invalid token'));
      }

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = { id: user._id, name: user.name, role: user.role };
      next();
    } catch (err) {
      next(new Error('Authentication error: ' + err.message));
    }
  });

  io.on('connection', (socket) => {
    const { user } = socket;

    // Join personal room
    socket.join(`user:${user.id}`);

    socket.on('team:join', (teamId) => {
      socket.join(`team:${teamId}`);
    });

    socket.on('team:leave', (teamId) => {
      socket.leave(`team:${teamId}`);
    });

    socket.on('chat:message', (data) => {
      const { teamId, message } = data;
      // Broadcast to the team room
      io.to(`team:${teamId}`).emit('chat:message', {
        senderId: user.id,
        senderName: user.name,
        message,
        timestamp: new Date()
      });
    });

    socket.on('disconnect', () => {
      // Automatic cleanup
    });
  });
};
