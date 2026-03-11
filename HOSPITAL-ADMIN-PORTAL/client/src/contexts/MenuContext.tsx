import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { menusService, MenuStructure, FlattenedMenuItem } from '@/services/menus.service';

interface MenuContextType {
  menuStructure: MenuStructure | null;
  mainMenuItems: FlattenedMenuItem[];
  bottomMenuItems: FlattenedMenuItem[];
  isLoading: boolean;
  error: string | null;
  refreshMenu: () => Promise<void>;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

interface MenuProviderProps {
  children: ReactNode;
}

export function MenuProvider({ children }: MenuProviderProps) {
  const [menuStructure, setMenuStructure] = useState<MenuStructure | null>(null);
  const [mainMenuItems, setMainMenuItems] = useState<FlattenedMenuItem[]>([]);
  const [bottomMenuItems, setBottomMenuItems] = useState<FlattenedMenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const processMenu = useCallback((structure: MenuStructure | null) => {
    if (!structure) {
      setMenuStructure(null);
      setMainMenuItems([]);
      setBottomMenuItems([]);
      return;
    }

    setMenuStructure(structure);

    // Flatten and separate menu items
    const flattenedItems = menusService.flattenMenuStructure(structure);
    const { mainItems, bottomItems } = menusService.separateMenuItems(flattenedItems);

    setMainMenuItems(mainItems);
    setBottomMenuItems(bottomItems);
  }, []);

  const fetchMenu = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const structure = await menusService.getHospitalAdminMenu();
      processMenu(structure);
    } catch (err) {
      console.error('Failed to fetch menu:', err);
      setError('Failed to load menu');
      processMenu(null);
    } finally {
      setIsLoading(false);
    }
  }, [processMenu]);

  const refreshMenu = useCallback(async () => {
    await fetchMenu();
  }, [fetchMenu]);

  // Fetch menu on mount and poll for updates every 30 seconds
  useEffect(() => {
    fetchMenu();

    // Poll for menu updates every 30 seconds for instant updates from Super Admin
    const pollInterval = setInterval(() => {
      fetchMenu();
    }, 30 * 1000);

    return () => clearInterval(pollInterval);
  }, [fetchMenu]);

  const value: MenuContextType = {
    menuStructure,
    mainMenuItems,
    bottomMenuItems,
    isLoading,
    error,
    refreshMenu,
  };

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const context = useContext(MenuContext);
  if (context === undefined) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
}
