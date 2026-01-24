import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { AppointmentsService } from './appointments.service';

interface AuthenticatedSocket extends Socket {
  doctorId?: string;
  doctorName?: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/appointments',
})
export class AppointmentsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedDoctors = new Map<string, string>(); // doctorId -> socketId

  constructor(
    private readonly appointmentsService: AppointmentsService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      client.doctorId = payload.sub;
      client.doctorName = `${payload.firstName} ${payload.lastName}`;

      this.connectedDoctors.set(payload.sub, client.id);

      client.emit('connected', {
        message: 'Successfully connected to appointments',
        doctorId: payload.sub,
      });

      console.log(`Doctor ${payload.sub} connected to appointments gateway`);
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.doctorId) {
      this.connectedDoctors.delete(client.doctorId);
      console.log(
        `Doctor ${client.doctorId} disconnected from appointments gateway`,
      );
    }
  }

  @SubscribeMessage('appointment.join')
  async handleJoinAppointment(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { appointmentId: string },
  ) {
    try {
      const appointment = await this.appointmentsService.findOne(
        data.appointmentId,
        client.doctorId,
      );

      client.join(`appointment:${data.appointmentId}`);

      client.emit('appointment.joined', {
        appointmentId: data.appointmentId,
        timestamp: new Date(),
      });

      return { success: true };
    } catch (error) {
      client.emit('appointment.error', {
        error: error.message,
        timestamp: new Date(),
      });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('appointment.leave')
  handleLeaveAppointment(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { appointmentId: string },
  ) {
    client.leave(`appointment:${data.appointmentId}`);

    client.emit('appointment.left', {
      appointmentId: data.appointmentId,
      timestamp: new Date(),
    });

    return { success: true };
  }

  /**
   * Emit appointment update to specific doctor
   */
  emitToDoctor(doctorId: string, event: string, data: any) {
    const socketId = this.connectedDoctors.get(doctorId);
    if (socketId) {
      this.server.to(socketId).emit(event, data);
      return true;
    }
    return false;
  }

  /**
   * Emit appointment update to appointment room
   */
  emitToAppointment(appointmentId: string, event: string, data: any) {
    this.server.to(`appointment:${appointmentId}`).emit(event, data);
  }

  /**
   * Broadcast appointment created
   */
  broadcastAppointmentCreated(appointment: any) {
    if (appointment.doctorId) {
      this.emitToDoctor(appointment.doctorId, 'appointment.created', {
        appointment,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Broadcast appointment updated
   */
  broadcastAppointmentUpdated(appointment: any) {
    this.emitToAppointment(appointment.id, 'appointment.updated', {
      appointment,
      timestamp: new Date(),
    });

    if (appointment.doctorId) {
      this.emitToDoctor(appointment.doctorId, 'appointment.updated', {
        appointment,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Broadcast appointment cancelled
   */
  broadcastAppointmentCancelled(appointment: any) {
    this.emitToAppointment(appointment.id, 'appointment.cancelled', {
      appointment,
      timestamp: new Date(),
    });

    if (appointment.doctorId) {
      this.emitToDoctor(appointment.doctorId, 'appointment.cancelled', {
        appointment,
        timestamp: new Date(),
      });
    }
  }

  /**
   * Check if doctor is online
   */
  isDoctorOnline(doctorId: string): boolean {
    return this.connectedDoctors.has(doctorId);
  }
}
