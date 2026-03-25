import { Entity, Column, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { MenuPath } from './menu-path.entity';

// Interface for menu item with nested children structure (path stored in menu_structure JSON)
export interface MenuItemNode {
  label: string;
  icon?: string;
  path?: string; // Path stored directly in menu_structure JSON
  features?: string[];
  children?: { [key: string]: MenuItemNode };
}

// Interface for the full menu structure stored as JSON
export interface MenuStructure {
  [key: string]: MenuItemNode;
}

@Entity('menu_items')
@Index(['portal'], { unique: true })
export class Menu extends BaseEntity {
  @Column({ length: 50 })
  portal: string; // e.g., 'Patient', 'Hospital', 'Doctor', 'Insurance', 'SuperAdmin'

  @Column({ type: 'json', nullable: true })
  menu_structure: MenuStructure; // Full menu hierarchy stored as JSON (without paths)

  @Column({ type: 'json', nullable: true })
  menu_order: string[]; // Ordered array of root-level menu keys

  @OneToMany(() => MenuPath, (menuPath) => menuPath.menu, { cascade: true })
  menuPaths: MenuPath[]; // Paths stored in separate table

  @Column({ type: 'text', nullable: true })
  description: string; // Optional description for the portal

  @Column({ default: true })
  isActive: boolean; // Whether this portal menu is active
}
