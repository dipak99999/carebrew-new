import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as mysql from 'mysql2/promise';
import { User, UserStatus } from '../../users/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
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
        throw new UnauthorizedException('User not found');
      }

      const masterUser = users[0];

      if (masterUser.status !== 'active') {
        throw new UnauthorizedException(
          'Account is suspended or inactive. Please contact support.',
        );
      }

      // Ensure user exists in local database for foreign key relationships
      let localUser = await this.userRepository.findOne({
        where: { id: masterUser.id },
      });

      if (!localUser) {
        // Create user in local database if doesn't exist
        localUser = this.userRepository.create({
          id: masterUser.id,
          email: masterUser.email,
          firstName: masterUser.firstName,
          lastName: masterUser.lastName,
          phone: masterUser.phone,
          avatar: masterUser.avatar,
          password: masterUser.password || '', // Dummy password, actual auth is in super admin
          status: UserStatus.ACTIVE,
          emailVerified: true,
        });
        await this.userRepository.save(localUser);
      }

      // Return user data for use in controllers
      return {
        id: masterUser.id,
        email: masterUser.email,
        firstName: masterUser.firstName,
        lastName: masterUser.lastName,
        type: 'patient',
        status: masterUser.status,
        phone: masterUser.phone,
        avatar: masterUser.avatar,
        isPatient: true,
        hasPatientAccess: true,
        hasDoctorAccess: masterUser.hasDoctorAccess || false,
        hasHospitalAccess: masterUser.hasHospitalAccess || false,
      };
    } finally {
      await connection.end();
    }
  }
}
