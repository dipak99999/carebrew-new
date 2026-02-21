import { apiClient } from '@/lib/api-client';

// Menu item structure from Super Admin
export interface MenuItemNode {
  label: string;
  icon?: string;
  path?: string;
  features?: string[];
  badge?: number;
  children?: { [key: string]: MenuItemNode };
}

// Full menu structure
export interface MenuStructure {
  [key: string]: MenuItemNode;
}

// Flattened menu item for sidebar rendering
export interface FlattenedMenuItem {
  key: string;
  label: string;
  icon?: string;
  path: string;
  badge?: number;
  features?: string[];
  parentKey?: string;
  level: number;
  children?: FlattenedMenuItem[];
}

class MenusService {
  // Get active menu structure for patient portal
  async getPatientMenu(): Promise<MenuStructure | null> {
    try {
      const response = await apiClient.get<MenuStructure | null>('/menus/active/patient');
      return response;
    } catch (error) {
      console.error('Failed to fetch patient menu:', error);
      return null;
    }
  }

  // Flatten nested menu structure for easier sidebar rendering
  flattenMenuStructure(
    menuStructure: MenuStructure | null,
    parentKey?: string,
    level: number = 0
  ): FlattenedMenuItem[] {
    if (!menuStructure) return [];

    const items: FlattenedMenuItem[] = [];

    Object.entries(menuStructure).forEach(([key, item]) => {
      const flatItem: FlattenedMenuItem = {
        key: parentKey ? `${parentKey}.${key}` : key,
        label: item.label,
        icon: item.icon,
        path: item.path || `/${key}`,
        badge: item.badge,
        features: item.features,
        parentKey,
        level,
      };

      // Recursively flatten children
      if (item.children && Object.keys(item.children).length > 0) {
        flatItem.children = this.flattenMenuStructure(
          item.children,
          flatItem.key,
          level + 1
        );
      }

      items.push(flatItem);
    });

    return items;
  }

  // Separate main menu items from bottom menu items
  separateMenuItems(items: FlattenedMenuItem[]): {
    mainItems: FlattenedMenuItem[];
    bottomItems: FlattenedMenuItem[];
  } {
    // Bottom items are typically: profile, settings, help
    const bottomKeys = ['profile', 'settings', 'help', 'support'];

    const mainItems: FlattenedMenuItem[] = [];
    const bottomItems: FlattenedMenuItem[] = [];

    items.forEach(item => {
      if (bottomKeys.includes(item.key.toLowerCase())) {
        bottomItems.push(item);
      } else {
        mainItems.push(item);
      }
    });

    return { mainItems, bottomItems };
  }
}

export const menusService = new MenusService();
