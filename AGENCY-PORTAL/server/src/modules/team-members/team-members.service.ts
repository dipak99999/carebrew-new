import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { TeamMember, TeamMemberStatus } from './entities/team-member.entity';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';
import { Role } from '../../common/enums/roles.enum';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class TeamMembersService {
  constructor(
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
    private readonly emailService: EmailService,
  ) {}

  async create(
    agencyId: string,
    createTeamMemberDto: CreateTeamMemberDto,
  ): Promise<TeamMember> {
    const { email, password, ...rest } = createTeamMemberDto;

    // Check if email already exists
    const existing = await this.teamMemberRepository.findOne({
      where: { email },
    });

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create team member
    const teamMember = this.teamMemberRepository.create({
      ...rest,
      email,
      password: hashedPassword,
      agencyId,
      status: TeamMemberStatus.ACTIVE,
      emailVerified: true,
    });

    const saved = await this.teamMemberRepository.save(teamMember);

    // Send invite email
    await this.emailService.sendInviteEmail(
      email,
      `${saved.firstName} ${saved.lastName}`,
      'Agency', // Agency name would come from agency entity
      saved.role,
    );

    return saved;
  }

  async findAll(agencyId: string): Promise<TeamMember[]> {
    return this.teamMemberRepository.find({
      where: { agencyId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(agencyId: string, id: string): Promise<TeamMember> {
    const teamMember = await this.teamMemberRepository.findOne({
      where: { id, agencyId },
      relations: ['agency'],
    });

    if (!teamMember) {
      throw new NotFoundException('Team member not found');
    }

    return teamMember;
  }

  async update(
    agencyId: string,
    id: string,
    currentUserId: string,
    currentUserRole: Role,
    updateTeamMemberDto: UpdateTeamMemberDto,
  ): Promise<TeamMember> {
    const teamMember = await this.findOne(agencyId, id);

    // Prevent non-owners from changing roles or status
    if (
      currentUserRole !== Role.OWNER &&
      (updateTeamMemberDto.role || updateTeamMemberDto.status)
    ) {
      throw new ForbiddenException('Only owners can change roles or status');
    }

    // Prevent owner from changing their own role
    if (currentUserId === id && updateTeamMemberDto.role) {
      throw new ForbiddenException('You cannot change your own role');
    }

    Object.assign(teamMember, updateTeamMemberDto);
    return this.teamMemberRepository.save(teamMember);
  }

  async remove(
    agencyId: string,
    id: string,
    currentUserId: string,
  ): Promise<void> {
    const teamMember = await this.findOne(agencyId, id);

    // Prevent owner from deleting themselves
    if (currentUserId === id) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    // Prevent deleting the last owner
    if (teamMember.role === Role.OWNER) {
      const ownerCount = await this.teamMemberRepository.count({
        where: { agencyId, role: Role.OWNER, status: TeamMemberStatus.ACTIVE },
      });

      if (ownerCount <= 1) {
        throw new ForbiddenException('Cannot delete the last owner');
      }
    }

    await this.teamMemberRepository.softDelete(id);
  }

  async toggleStatus(
    agencyId: string,
    id: string,
    currentUserId: string,
  ): Promise<TeamMember> {
    const teamMember = await this.findOne(agencyId, id);

    if (currentUserId === id) {
      throw new ForbiddenException('You cannot change your own status');
    }

    teamMember.status =
      teamMember.status === TeamMemberStatus.ACTIVE
        ? TeamMemberStatus.INACTIVE
        : TeamMemberStatus.ACTIVE;

    return this.teamMemberRepository.save(teamMember);
  }

  async updateRole(
    agencyId: string,
    id: string,
    currentUserId: string,
    role: Role,
  ): Promise<TeamMember> {
    const teamMember = await this.findOne(agencyId, id);

    if (currentUserId === id) {
      throw new ForbiddenException('You cannot change your own role');
    }

    teamMember.role = role;
    return this.teamMemberRepository.save(teamMember);
  }
}
