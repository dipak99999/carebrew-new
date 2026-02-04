import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import * as mysql from 'mysql2/promise';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    // Connect to Super Admin database to validate patient
    const connection = await mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [payload.sub],
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new UnauthorizedException('Patient not found');
      }

      const patient = users[0];

      if (patient.status !== 'active') {
        throw new UnauthorizedException(
          'Account is suspended or inactive. Please contact support.',
        );
      }

      // Return user data for use in controllers
      return {
        id: patient.id,
        email: patient.email,
        firstName: patient.firstName,
        lastName: patient.lastName,
        type: 'patient',
        status: patient.status,
        phone: patient.phone,
        avatar: patient.avatar,
        isPatient: true,
        hasPatientAccess: true,
        hasDoctorAccess: patient.hasDoctorAccess || false,
        hasHospitalAccess: patient.hasHospitalAccess || false,
      };
    } finally {
      await connection.end();
    }
  }
}
