import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('accreditations')
export class Accreditation extends BaseEntity {
  @Column({ length: 100, unique: true })
  @Index()
  name: string;

  @Column({ length: 100, unique: true })
  @Index()
  code: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({ length: 255, nullable: true })
  logoUrl: string;

  @Column({ length: 100, nullable: true })
  issuingOrganization: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  displayOrder: number;
}
