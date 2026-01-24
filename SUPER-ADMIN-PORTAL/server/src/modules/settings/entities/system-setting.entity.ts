import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('system_settings')
export class SystemSetting extends BaseEntity {
  @Column({ length: 100, unique: true })
  @Index()
  key: string;

  @Column('text')
  value: string;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ length: 50, default: 'string' })
  dataType: string;

  @Column({ default: false })
  isPublic: boolean;
}
