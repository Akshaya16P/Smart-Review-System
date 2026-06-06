/**
 * Socket Service
 * Manages the Socket.io instance without using global variables.
 */
class SocketService {
  constructor() {
    this.io = null;
  }

  init(ioInstance) {
    this.io = ioInstance;
    return this.io;
  }

  getIO() {
    return this.io;
  }

  emitToTeam(teamId, event, data) {
    if (this.io) {
      this.io.to(`team:${teamId}`).emit(event, data);
    }
  }

  emitToUser(userId, event, data) {
    if (this.io) {
      this.io.to(`user:${userId}`).emit(event, data);
    }
  }
}

export const socketService = new SocketService();
