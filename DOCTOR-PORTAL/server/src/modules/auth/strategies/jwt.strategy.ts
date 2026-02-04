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
    // Connect to Super Admin database to validate doctor
    const connection = await mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasDoctorAccess = 1',
        [payload.sub],
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new UnauthorizedException('Doctor not found');
      }

      const doctor = users[0];

      if (doctor.status !== 'active') {
        throw new UnauthorizedException(
          'Account is suspended or inactive. Please contact support.',
        );
      }

      // Parse doctorDetails JSON
      let doctorDetails: any = {};
      if (doctor.doctorDetails) {
        try {
          doctorDetails = typeof doctor.doctorDetails === 'string'
            ? JSON.parse(doctor.doctorDetails)
            : doctor.doctorDetails;
        } catch (e) {
          doctorDetails = {};
        }
      }

      // Return user data for use in controllers
      return {
        id: doctor.id,
        email: doctor.email,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        status: doctor.status,
        primarySpecialization: doctorDetails?.specialization?.primary || '',
        medicalLicenseNumber: doctorDetails?.credentials?.medicalLicenseNumber || '',
        doctorId: doctor.id,
      };
    } finally {
      await connection.end();
    }
  }
}
