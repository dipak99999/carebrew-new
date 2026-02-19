import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Menu } from './menu.entity';

@Entity('menu_paths')
@Index(['menuId', 'menuKey'], { unique: true })
export class MenuPath extends BaseEntity {
  @Column({ name: 'menu_id' })
  menuId: string;

  @ManyToOne(() => Menu, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'menu_id' })
  menu: Menu;

  @Column({ name: 'menu_key', length: 100 })
  menuKey: string; // e.g., "dashboard", "patients", "patients.list" for nested items

  @Column({ length: 255 })
  path: string; // e.g., "/dashboard", "/patients", "/patients/list"
}
