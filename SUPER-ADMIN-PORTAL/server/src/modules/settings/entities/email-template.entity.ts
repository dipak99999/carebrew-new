import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('email_templates')
export class EmailTemplate extends BaseEntity {
  @Column({ length: 100, unique: true })
  @Index()
  code: string;

  @Column({ length: 255 })
  name: string;

  @Column({ length: 500 })
  subject: string;

  @Column('text')
  body: string;

  @Column({ length: 100, nullable: true })
  category: string;

  @Column('simple-json', { nullable: true })
  variables: string[];

  @Column({ default: true })
  isActive: boolean;
}
