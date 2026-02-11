import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu, MenuStructure, MenuItemNode } from './entities/menu.entity';
import { MenuPath } from './entities/menu-path.entity';
import { CreateMenuDto, UpdateMenuDto } from './dto';

// Extended interface for menu item with path (used in API requests)
interface MenuItemNodeWithPath extends MenuItemNode {
  path?: string;
}

// Interface for paths mapping (returned to frontend)
export interface MenuPathsMap {
  [key: string]: string;
}

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu)
    private readonly menuRepository: Repository<Menu>,
    @InjectRepository(MenuPath)
    private readonly menuPathRepository: Repository<MenuPath>,
  ) {}

  // Helper to convert MenuPath[] to paths map
  private pathsToMap(menuPaths: MenuPath[]): MenuPathsMap {
    const map: MenuPathsMap = {};
    menuPaths?.forEach((mp) => {
      map[mp.menuKey] = mp.path;
    });
    return map;
  }

  // Create a new portal with its menu structure
  async create(createMenuDto: CreateMenuDto): Promise<Menu> {
    // Check if portal already exists
    const existing = await this.menuRepository.findOne({
      where: { portal: createMenuDto.portal },
    });
    if (existing) {
      throw new ConflictException(`Portal "${createMenuDto.portal}" already exists`);
    }

    const menu = this.menuRepository.create(createMenuDto);
    return await this.menuRepository.save(menu);
  }

  // Get all portals with their menu structures
  async findAll(): Promise<(Menu & { paths: MenuPathsMap })[]> {
    const menus = await this.menuRepository.find({
      relations: ['menuPaths'],
      order: { portal: 'ASC' },
    });
    return menus.map((menu) => ({
      ...menu,
      paths: this.pathsToMap(menu.menuPaths),
    }));
  }

  // Get all portal names (unique list)
  async findAllPortals(): Promise<string[]> {
    const result = await this.menuRepository.find({
      select: ['portal'],
      order: { portal: 'ASC' },
    });
    return result.map((r) => r.portal);
  }

  // Get menu by portal name (with paths)
  async findByPortal(portal: string): Promise<Menu & { paths: MenuPathsMap }> {
    const menu = await this.menuRepository.findOne({
      where: { portal },
      relations: ['menuPaths'],
    });
    if (!menu) {
      throw new NotFoundException(`Portal "${portal}" not found`);
    }
    return {
      ...menu,
      paths: this.pathsToMap(menu.menuPaths),
    };
  }

  // Get menu by ID
  async findOne(id: string): Promise<Menu & { paths: MenuPathsMap }> {
    const menu = await this.menuRepository.findOne({
      where: { id },
      relations: ['menuPaths'],
    });
    if (!menu) {
      throw new NotFoundException(`Menu with ID ${id} not found`);
    }
    return {
      ...menu,
      paths: this.pathsToMap(menu.menuPaths),
    };
  }

  // Update portal menu structure
  async update(id: string, updateMenuDto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.findOne(id);
    Object.assign(menu, updateMenuDto);
    return await this.menuRepository.save(menu);
  }

  // Update menu structure by portal name
  async updateByPortal(portal: string, updateMenuDto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.findByPortal(portal);
    Object.assign(menu, updateMenuDto);
    return await this.menuRepository.save(menu);
  }

  // Helper to get nested object by dot-notation path
  private getNestedItem(obj: any, path: string): MenuItemNode | undefined {
    const keys = path.split('.');
    let current = obj;
    for (const key of keys) {
      if (current?.children?.[key]) {
        current = current.children[key];
      } else if (current?.[key]) {
        current = current[key];
      } else {
        return undefined;
      }
    }
    return current;
  }

  // Helper to set nested object by dot-notation path
  private setNestedItem(obj: any, path: string, itemKey: string, value: any): void {
    const keys = path.split('.');
    let current = obj;

    // Navigate to the parent
    for (const key of keys) {
      if (current?.children?.[key]) {
        current = current.children[key];
      } else if (current?.[key]) {
        current = current[key];
      } else {
        return; // Parent not found
      }
    }

    // Set the item as a child
    current.children = current.children || {};
    current.children[itemKey] = value;
  }

  // Helper to delete nested item by dot-notation path
  private deleteNestedItem(obj: any, path: string, itemKey: string): void {
    const keys = path.split('.');
    let current = obj;

    // Navigate to the parent
    for (const key of keys) {
      if (current?.children?.[key]) {
        current = current.children[key];
      } else if (current?.[key]) {
        current = current[key];
      } else {
        return; // Parent not found
      }
    }

    // Delete the item from children
    if (current?.children?.[itemKey]) {
      delete current.children[itemKey];
    }
  }

  // Add or update a menu item in the structure (supports deep nesting)
  async addMenuItem(
    portal: string,
    itemKey: string,
    itemData: MenuItemNodeWithPath,
    parentKey?: string,
  ): Promise<Menu & { paths: MenuPathsMap }> {
    const menuWithPaths = await this.findByPortal(portal);
    const structure = menuWithPaths.menu_structure || {};

    // Extract path from itemData and store separately
    const { path, ...menuItemWithoutPath } = itemData;

    // Build the path key (e.g., "parent.child.grandchild" for nested items)
    const pathKey = parentKey ? `${parentKey}.${itemKey}` : itemKey;

    // Store path in separate menu_paths table if provided
    if (path) {
      // Check if path already exists for this menu key
      const existingPath = await this.menuPathRepository.findOne({
        where: { menuId: menuWithPaths.id, menuKey: pathKey },
      });

      if (existingPath) {
        // Update existing path
        existingPath.path = path;
        await this.menuPathRepository.save(existingPath);
      } else {
        // Create new path record
        const newPath = this.menuPathRepository.create({
          menuId: menuWithPaths.id,
          menuKey: pathKey,
          path: path,
        });
        await this.menuPathRepository.save(newPath);
      }
    }

    if (parentKey) {
      // Check if it's a deep nested path (contains dots)
      if (parentKey.includes('.')) {
        // Deep nested - use helper to set the item
        this.setNestedItem(structure, parentKey, itemKey, menuItemWithoutPath);
      } else {
        // First level child - add directly to parent's children
        if (structure[parentKey]) {
          structure[parentKey].children = structure[parentKey].children || {};
          structure[parentKey].children[itemKey] = menuItemWithoutPath;
        }
      }
    } else {
      // Add at root level
      structure[itemKey] = menuItemWithoutPath;
    }

    // Update menu structure
    await this.menuRepository.update(menuWithPaths.id, {
      menu_structure: structure,
    });

    // Return updated menu with paths
    return this.findByPortal(portal);
  }

  // Remove a menu item from the structure (supports deep nesting)
  async removeMenuItem(portal: string, itemKey: string, parentKey?: string): Promise<Menu & { paths: MenuPathsMap }> {
    const menuWithPaths = await this.findByPortal(portal);
    const structure = menuWithPaths.menu_structure || {};

    // Build the path key to remove
    const pathKey = parentKey ? `${parentKey}.${itemKey}` : itemKey;

    // Remove path from menu_paths table
    await this.menuPathRepository.delete({
      menuId: menuWithPaths.id,
      menuKey: pathKey,
    });

    // Also remove any child paths (paths that start with pathKey.)
    await this.menuPathRepository
      .createQueryBuilder()
      .delete()
      .where('menu_id = :menuId', { menuId: menuWithPaths.id })
      .andWhere('menu_key LIKE :keyPattern', { keyPattern: `${pathKey}.%` })
      .execute();

    if (parentKey) {
      // Check if it's a deep nested path (contains dots)
      if (parentKey.includes('.')) {
        // Deep nested - use helper to delete the item
        this.deleteNestedItem(structure, parentKey, itemKey);
      } else {
        // First level child - delete directly from parent's children
        if (structure[parentKey]?.children) {
          delete structure[parentKey].children[itemKey];
        }
      }
    } else {
      // Delete from root level
      delete structure[itemKey];
    }

    // Update menu structure
    await this.menuRepository.update(menuWithPaths.id, {
      menu_structure: structure,
    });

    // Return updated menu with paths
    return this.findByPortal(portal);
  }

  // Delete portal
  async remove(id: string): Promise<void> {
    const menu = await this.findOne(id);
    await this.menuRepository.softRemove(menu);
  }

  // Delete portal by name
  async removeByPortal(portal: string): Promise<void> {
    const menu = await this.findByPortal(portal);
    await this.menuRepository.softRemove(menu);
  }

  // Toggle portal active status
  async toggleStatus(id: string): Promise<Menu> {
    const menu = await this.findOne(id);
    menu.isActive = !menu.isActive;
    return await this.menuRepository.save(menu);
  }

  // Get active menu structure for a portal (for frontend sidebar)
  async getActiveMenuStructure(portal: string): Promise<MenuStructure | null> {
    const menu = await this.menuRepository.findOne({
      where: { portal, isActive: true },
    });
    return menu?.menu_structure || null;
  }
}
