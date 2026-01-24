import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { TeamMember, TeamMemberStatus } from '../../team-members/entities/team-member.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(TeamMember)
    private teamMemberRepository: Repository<TeamMember>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const teamMember = await this.teamMemberRepository.findOne({
      where: { id: payload.sub },
      relations: ['agency'],
    });

    if (!teamMember) {
      throw new UnauthorizedException('Invalid token');
    }

    if (teamMember.status !== TeamMemberStatus.ACTIVE) {
      throw new UnauthorizedException('Account is not active');
    }

    // Return user object that will be attached to request.user
    return {
      id: teamMember.id,
      email: teamMember.email,
      agencyId: teamMember.agencyId,
      role: teamMember.role,
      firstName: teamMember.firstName,
      lastName: teamMember.lastName,
    };
  }
}
