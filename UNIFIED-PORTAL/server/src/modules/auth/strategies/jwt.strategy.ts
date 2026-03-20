import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus } from '../../users/entities/user.entity';
import { JwtPayload } from '../../../common/interfaces/jwt-payload.interface';
import * as mysql from 'mysql2/promise';

/**
 * JWT Strategy for validating JWT tokens
 * Attaches user with role and permissions to the request
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'hospital-admin-default-secret',
    });
  }

  async validate(payload: JwtPayload) {
    // Check if this is a hospital admin user (has hospitalId in payload)
    if (payload.hospitalId) {
      return await this.validateHospitalUser(payload);
    }

    // Fetch regular staff user with role and permissions
    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
      relations: ['role', 'role.rolePermissions', 'role.rolePermissions.permission'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Check if user is active
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Account is not active');
    }

    // Attach user with role and permissions to request
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roleId: user.roleId,
      roleName: user.role?.name,
      department: user.department,
      designation: user.designation,
      permissions: user.role?.rolePermissions?.map(rp => rp.permission.code) || [],
      status: user.status,
    };
  }

  /**
   * Validate hospital admin user from Super Admin database
   */
  private async validateHospitalUser(payload: JwtPayload) {
    const connection = await mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasHospitalAccess = 1',
        [payload.sub]
      );

      const users = rows as any[];
      await connection.end();

      if (!users || users.length === 0) {
        throw new UnauthorizedException('Hospital user not found');
      }

      const user = users[0];

      // Check if user is active
      if (user.status !== 'active') {
        throw new UnauthorizedException('Account is not active');
      }

      // Parse hospitalDetails JSON
      let hospitalDetails: any = {};
      if (user.hospitalDetails) {
        try {
          hospitalDetails = typeof user.hospitalDetails === 'string'
            ? JSON.parse(user.hospitalDetails)
            : user.hospitalDetails;
        } catch (e) {
          hospitalDetails = {};
        }
      }

      // Return hospital admin user data
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        hospitalId: payload.hospitalId || user.id,
        hospitalName: hospitalDetails?.hospital?.name || '',
        hospitalEmail: hospitalDetails?.hospital?.email || user.email,
        roleId: 'hospital_admin',
        roleName: 'Hospital Admin',
        department: 'Administration',
        designation: 'Hospital Administrator',
        permissions: ['all'],
        status: user.status,
        isHospitalAdmin: true,
      };
    } catch (error) {
      try {
        await connection.end();
      } catch {}
      throw error;
    }
  }
}
