import { Server as SocketIOServer } from 'socket.io';
import { logger } from '../utils/logger';

let ioInstance: SocketIOServer | null = null;

export const initSocket = (io: SocketIOServer) => {
  ioInstance = io;

  ioInstance.on('connection', (socket) => {
    logger.info(`Socket client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      logger.info(`Socket client disconnected: ${socket.id}`);
    });
  });
};

export const getIO = (): SocketIOServer | null => {
  return ioInstance;
};

export const emitEvent = (eventName: string, data: any) => {
  if (ioInstance) {
    ioInstance.emit(eventName, data);
    logger.debug(`Socket event emitted: ${eventName}`);
  } else {
    logger.warn(`Socket.IO not initialized. Failed to emit ${eventName}`);
  }
};
