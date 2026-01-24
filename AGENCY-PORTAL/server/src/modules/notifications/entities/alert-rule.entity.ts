import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum AlertRuleType {
  VISA_EXPIRY = 'visa_expiry',
  PAYMENT_OVERDUE = 'payment_overdue',
  TREATMENT_REMINDER = 'treatment_reminder',
  INCOMPLETE_CHECKLIST = 'incomplete_checklist',
}

@Entity('alert_rules')
@Index(['agencyId', 'isActive'])
export class AlertRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  agencyId: string;

  @Column()
  ruleName: string;

  @Column({
    type: 'enum',
    enum: AlertRuleType,
  })
  ruleType: AlertRuleType;

  @Column({ default: true })
  isActive: boolean;

  @Column('jsonb')
  triggerCondition: {
    field: string;
    operator: string;
    value: any;
  };

  @Column({ type: 'int', nullable: true })
  triggerDays: number;

  @Column('jsonb')
  notifyRoles: string[];

  @Column('jsonb')
  notifyUsers: string[];

  @Column('text')
  messageTemplate: string;

  @Column({
    type: 'enum',
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  })
  priority: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
