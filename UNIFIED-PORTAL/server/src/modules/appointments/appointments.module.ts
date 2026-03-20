import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AppointmentsController } from './appointments.controller';
import { AppointmentsService } from './appointments.service';
import { AppointmentsGateway } from './appointments.gateway';
import { Appointment } from './entities/appointment.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import { EmailModule } from '../../common/services/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Appointment, Doctor]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      signOptions: { expiresIn: '24h' },
    }),
    EmailModule,
  ],
  controllers: [AppointmentsController],
  providers: [AppointmentsService, AppointmentsGateway],
  exports: [AppointmentsService, AppointmentsGateway],
})
export class AppointmentsModule {}
