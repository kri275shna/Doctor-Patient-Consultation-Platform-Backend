import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt.utils';
import { logger } from '../config/logger';
import { ConsultationRepository } from '../repositories/consultation.repository';

export class SocketService {
  private static io: Server | null = null;

  static init(server: HttpServer) {
    this.io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.io.use((socket: Socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers['authorization'];
        if (!token) {
          return next(new Error('Authentication error: Token missing'));
        }

        const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
        const decoded = verifyAccessToken(actualToken);

        socket.data.user = decoded;
        next();
      } catch (error) {
        logger.warn('Socket connection authentication failed');
        next(new Error('Authentication error: Invalid token'));
      }
    });

    this.io.on('connection', (socket: Socket) => {
      const user = socket.data.user;
      logger.info(`Socket client connected: ${socket.id} | User: ${user.email}`);

      socket.on('join_room', async (data: { consultationId: string }) => {
        try {
          const { consultationId } = data;
          
          const consultation = await ConsultationRepository.findById(consultationId);
          if (!consultation) {
            socket.emit('error', { message: 'Consultation not found' });
            return;
          }

          const isPatient = consultation.patientId === user.userId;
          const isDoctor = consultation.doctor.userId === user.userId;

          if (!isPatient && !isDoctor) {
            socket.emit('error', { message: 'Forbidden' });
            return;
          }

          const roomName = `consultation_${consultationId}`;
          socket.join(roomName);
          logger.info(`Socket ${socket.id} joined room ${roomName}`);
          socket.emit('joined_room', { room: roomName });
        } catch (error) {
          logger.error('Socket room join failed', error);
          socket.emit('error', { message: 'Failed to join room' });
        }
      });

      socket.on('disconnect', () => {
        logger.info(`Socket client disconnected: ${socket.id}`);
      });
    });
  }

  static sendMessageToRoom(consultationId: string, message: any) {
    if (!this.io) {
      logger.warn('Socket.io server not initialized; skipping emit');
      return;
    }
    const roomName = `consultation_${consultationId}`;
    this.io.to(roomName).emit('message:received', message);
    logger.info(`Broadcast message to socket room: ${roomName}`);
  }
}
