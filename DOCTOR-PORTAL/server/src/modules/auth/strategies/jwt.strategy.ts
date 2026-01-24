import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from '../../doctors/entities/doctor.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const doctor = await this.doctorRepository.findOne({
      where: { id: payload.sub },
    });

    if (!doctor) {
      throw new UnauthorizedException('Doctor not found');
    }

    if (
      doctor.status !== 'active' &&
      doctor.status !== 'pending_verification'
    ) {
      throw new UnauthorizedException(
        'Account is suspended or inactive. Please contact support.',
      );
    }

    return doctor;
  }
}
