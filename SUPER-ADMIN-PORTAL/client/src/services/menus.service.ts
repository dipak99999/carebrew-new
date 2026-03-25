import apiClient from '@/lib/api-client';

// Interface for menu item node with nested children (path kept for UI compatibility)
export interface MenuItemNode {
  label: string;
  icon?: string;
  path?: string; // Used in UI, stored in separate 'paths' column in DB
  features?: string[];
  children?: { [key: string]: MenuItemNode };
}

// Interface for the full menu structure
export interface MenuStructure {
  [key: string]: MenuItemNode;
}

// Interface for paths mapping
export interface MenuPaths {
  [key: string]: string; // e.g., { "dashboard": "/dashboard", "patients.list": "/patients/list" }
}

// Interface for portal menu
export interface PortalMenu {
  id: string;
  portal: string;
  menu_structure: MenuStructure | null;
  menu_order?: string[]; // Ordered array of root-level menu keys
  paths: MenuPaths | null; // Paths stored in separate column
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePortalDto {
  portal: string;
  menu_structure?: MenuStructure;
  paths?: MenuPaths;
  description?: string;
  isActive?: boolean;
}

export interface UpdatePortalDto extends Partial<CreatePortalDto> {}

export const menusService = {
  // Get all portals with their menu structures
  async getAll(): Promise<PortalMenu[]> {
    const response = await apiClient.get('/menus');
    return response.data.data || response.data;
  },

  // Get all portal names
  async getAllPortals(): Promise<string[]> {
    const response = await apiClient.get('/menus/portals');
    return response.data.data || response.data;
  },

  // Get menu by portal name
  async getByPortal(portal: string): Promise<PortalMenu> {
    const response = await apiClient.get(`/menus/portal/${portal}`);
    return response.data.data || response.data;
  },

  // Get active menu structure for a portal
  async getActiveMenuStructure(portal: string): Promise<MenuStructure | null> {
    const response = await apiClient.get(`/menus/active/${portal}`);
    return response.data.data || response.data;
  },

  // Get portal by ID
  async getOne(id: string): Promise<PortalMenu> {
    const response = await apiClient.get(`/menus/${id}`);
    return response.data.data || response.data;
  },

  // Create a new portal
  async create(data: CreatePortalDto): Promise<PortalMenu> {
    const response = await apiClient.post('/menus', data);
    return response.data.data || response.data;
  },

  // Update portal by ID
  async update(id: string, data: UpdatePortalDto): Promise<PortalMenu> {
    const response = await apiClient.patch(`/menus/${id}`, data);
    return response.data.data || response.data;
  },

  // Update portal by name
  async updateByPortal(portal: string, data: UpdatePortalDto): Promise<PortalMenu> {
    const response = await apiClient.patch(`/menus/portal/${portal}`, data);
    return response.data.data || response.data;
  },

  // Add or update a menu item in the structure
  async addMenuItem(
    portal: string,
    itemKey: string,
    itemData: MenuItemNode,
    parentKey?: string,
  ): Promise<PortalMenu> {
    const response = await apiClient.post(`/menus/portal/${portal}/item`, {
      itemKey,
      itemData,
      parentKey,
    });
    return response.data.data || response.data;
  },

  // Remove a menu item from the structure
  async removeMenuItem(portal: string, itemKey: string, parentKey?: string): Promise<PortalMenu> {
    const response = await apiClient.delete(`/menus/portal/${portal}/item/${itemKey}`, {
      data: { parentKey },
    });
    return response.data.data || response.data;
  },

  // Delete portal by ID
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/menus/${id}`);
  },

  // Delete portal by name
  async deleteByPortal(portal: string): Promise<void> {
    await apiClient.delete(`/menus/portal/${portal}`);
  },

  // Toggle portal active status
  async toggleStatus(id: string): Promise<PortalMenu> {
    const response = await apiClient.patch(`/menus/${id}/toggle`);
    return response.data.data || response.data;
  },

  // Reorder menu items (drag and drop)
  async reorderMenuItems(
    portal: string,
    orderedKeys: string[],
    parentKey?: string,
  ): Promise<PortalMenu> {
    const response = await apiClient.post(`/menus/portal/${portal}/reorder`, {
      orderedKeys,
      parentKey,
    });
    return response.data.data || response.data;
  },
};
