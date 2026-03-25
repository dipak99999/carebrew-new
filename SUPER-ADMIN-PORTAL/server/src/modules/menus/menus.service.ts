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
  // Path is saved directly in menu_structure JSON along with label, icon, features
  async addMenuItem(
    portal: string,
    itemKey: string,
    itemData: MenuItemNodeWithPath,
    parentKey?: string,
  ): Promise<Menu & { paths: MenuPathsMap }> {
    const menuWithPaths = await this.findByPortal(portal);
    const structure = menuWithPaths.menu_structure || {};

    // Keep path in the menu item (save in menu_structure JSON)
    const menuItemToSave: MenuItemNode = {
      label: itemData.label,
      icon: itemData.icon,
      path: itemData.path, // Save path directly in menu_structure
      features: itemData.features,
      children: itemData.children,
    };

    // Clean up undefined values
    if (!menuItemToSave.icon) delete menuItemToSave.icon;
    if (!menuItemToSave.path) delete menuItemToSave.path;
    if (!menuItemToSave.features || menuItemToSave.features.length === 0) delete menuItemToSave.features;
    if (!menuItemToSave.children || Object.keys(menuItemToSave.children).length === 0) delete menuItemToSave.children;

    if (parentKey) {
      // Check if it's a deep nested path (contains dots)
      if (parentKey.includes('.')) {
        // Deep nested - use helper to set the item
        this.setNestedItem(structure, parentKey, itemKey, menuItemToSave);
      } else {
        // First level child - add directly to parent's children
        if (structure[parentKey]) {
          structure[parentKey].children = structure[parentKey].children || {};
          structure[parentKey].children[itemKey] = menuItemToSave;
        }
      }
    } else {
      // Add at root level
      structure[itemKey] = menuItemToSave;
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
  // Case-insensitive portal lookup
  // Returns menu items in the order specified by menu_order
  async getActiveMenuStructure(portal: string): Promise<MenuStructure | null> {
    const menu = await this.menuRepository
      .createQueryBuilder('menu')
      .where('LOWER(menu.portal) = LOWER(:portal)', { portal })
      .andWhere('menu.isActive = :isActive', { isActive: true })
      .getOne();

    if (!menu?.menu_structure) {
      return null;
    }

    // If menu_order exists, rebuild structure in that order
    if (menu.menu_order && Array.isArray(menu.menu_order)) {
      const orderedStructure: MenuStructure = {};

      // Add items in the specified order
      menu.menu_order.forEach((key) => {
        if (menu.menu_structure[key]) {
          orderedStructure[key] = menu.menu_structure[key];
        }
      });

      // Add any remaining items that aren't in menu_order (for backwards compatibility)
      Object.keys(menu.menu_structure).forEach((key) => {
        if (!orderedStructure[key]) {
          orderedStructure[key] = menu.menu_structure[key];
        }
      });

      return orderedStructure;
    }

    return menu.menu_structure;
  }

  // Reorder menu items (for drag and drop functionality)
  // Takes an array of keys in the new order and rebuilds the menu structure
  async reorderMenuItems(
    portal: string,
    orderedKeys: string[],
    parentKey?: string,
  ): Promise<Menu & { paths: MenuPathsMap }> {
    const menu = await this.menuRepository.findOne({
      where: { portal },
    });

    if (!menu) {
      throw new NotFoundException(`Portal "${portal}" not found`);
    }

    const structure = JSON.parse(JSON.stringify(menu.menu_structure || {}));

    if (parentKey) {
      // Reorder children of a parent item
      const parent = this.getNestedItem(structure, parentKey);
      if (parent && parent.children) {
        const oldChildren = parent.children;
        const newChildren: { [key: string]: MenuItemNode } = {};

        // Rebuild children in new order
        orderedKeys.forEach((key) => {
          if (oldChildren[key]) {
            newChildren[key] = oldChildren[key];
          }
        });

        // Add any remaining items that weren't in the orderedKeys
        Object.keys(oldChildren).forEach((key) => {
          if (!newChildren[key]) {
            newChildren[key] = oldChildren[key];
          }
        });

        parent.children = newChildren;
      }

      // Update menu structure for parent reordering
      await this.menuRepository.update(menu.id, {
        menu_structure: structure,
      });
    } else {
      // Reorder root level items
      const newStructure: MenuStructure = {};

      // Rebuild structure in new order
      orderedKeys.forEach((key) => {
        if (structure[key]) {
          newStructure[key] = structure[key];
        }
      });

      // Add any remaining items that weren't in the orderedKeys
      Object.keys(structure).forEach((key) => {
        if (!newStructure[key]) {
          newStructure[key] = structure[key];
        }
      });

      // Update menu structure and save the order
      await this.menuRepository.update(menu.id, {
        menu_structure: newStructure,
        menu_order: orderedKeys,
      });
    }

    // Fetch fresh data to return
    return this.findByPortal(portal);
  }
}
