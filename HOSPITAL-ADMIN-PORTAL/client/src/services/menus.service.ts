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

// API response wrapper from backend
interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

class MenusService {
  // Get active menu structure for hospital admin portal
  async getHospitalAdminMenu(): Promise<MenuStructure | null> {
    try {
      const response = await apiClient.get<ApiResponse<MenuStructure | null>>('/menus/active/hospital');
      // Backend wraps response in { success, data, timestamp }
      return response.data?.data || null;
    } catch (error) {
      console.error('Failed to fetch hospital admin menu:', error);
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

    // Sort by predefined order: Dashboard first, then Patients, then others
    const menuOrder = ['dashboard', 'patients', 'doctors'];

    mainItems.sort((a, b) => {
      const aIndex = menuOrder.indexOf(a.key.toLowerCase());
      const bIndex = menuOrder.indexOf(b.key.toLowerCase());

      // If both are in the order list, sort by that order
      if (aIndex !== -1 && bIndex !== -1) {
        return aIndex - bIndex;
      }
      // If only a is in the list, it comes first
      if (aIndex !== -1) return -1;
      // If only b is in the list, it comes first
      if (bIndex !== -1) return 1;
      // Otherwise keep original order
      return 0;
    });

    return { mainItems, bottomItems };
  }
}

export const menusService = new MenusService();
