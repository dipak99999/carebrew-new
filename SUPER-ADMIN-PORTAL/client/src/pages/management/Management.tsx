import { useState, useEffect } from 'react';
import {
  Settings2,
  Plus,
  Edit2,
  Trash2,
  ChevronRight,
  ChevronDown,
  X,
  Layers,
  Grid3X3,
} from 'lucide-react';
import { toast } from 'sonner';
import { menusService, PortalMenu, MenuStructure, MenuItemNode, MenuPaths } from '@/services/menus.service';

export function Management() {
  const [portals, setPortals] = useState<string[]>([]);
  const [selectedPortal, setSelectedPortal] = useState<string>('');
  const [portalData, setPortalData] = useState<PortalMenu | null>(null);
  const [menuStructure, setMenuStructure] = useState<MenuStructure>({});
  const [menuPaths, setMenuPaths] = useState<MenuPaths>({});
  const [isLoading, setIsLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Modal states
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isAddPortalOpen, setIsAddPortalOpen] = useState(false);
  const [newPortalName, setNewPortalName] = useState('');
  const [editingItem, setEditingItem] = useState<{ key: string; parentKey?: string } | null>(null);

  // Features modal states
  const [isFeaturesModalOpen, setIsFeaturesModalOpen] = useState(false);
  const [featuresMenuKey, setFeaturesMenuKey] = useState<string>('');
  const [featuresParentKey, setFeaturesParentKey] = useState<string | undefined>(undefined);
  const [currentFeatures, setCurrentFeatures] = useState<string[]>([]);
  const [newFeature, setNewFeature] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    label: '',
    path: '',
    icon: '',
    parentKey: '',
  });

  // Fetch portals on mount
  useEffect(() => {
    fetchPortals();
  }, []);

  // Fetch menu data when portal changes
  useEffect(() => {
    if (selectedPortal) {
      fetchPortalData(selectedPortal);
    } else {
      setPortalData(null);
      setMenuStructure({});
      setMenuPaths({});
    }
  }, [selectedPortal]);

  const fetchPortals = async () => {
    try {
      const data = await menusService.getAllPortals();
      setPortals(data);
      if (data.length > 0 && !selectedPortal) {
        setSelectedPortal(data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch portals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPortalData = async (portal: string) => {
    setIsLoading(true);
    try {
      const data = await menusService.getByPortal(portal);
      setPortalData(data);
      setMenuStructure(data.menu_structure || {});
      setMenuPaths(data.paths || {});
    } catch (error) {
      console.error('Failed to fetch portal data:', error);
      setMenuStructure({});
      setMenuPaths({});
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      label: '',
      path: '',
      icon: '',
      parentKey: '',
    });
  };

  const openAddModal = () => {
    resetForm();
    setEditingItem(null);
    setIsAddMenuOpen(true);
  };

  const openEditModal = (key: string, item: MenuItemNode, parentKey?: string) => {
    const fullKey = parentKey ? `${parentKey}.${key}` : key;
    setFormData({
      label: item.label,
      path: menuPaths[fullKey] || '',
      icon: item.icon || '',
      parentKey: parentKey || '',
    });
    setEditingItem({ key, parentKey });
    setIsAddMenuOpen(true);
  };

  const closeModal = () => {
    setIsAddMenuOpen(false);
    setEditingItem(null);
    resetForm();
  };

  // Add Portal functions
  const handleAddPortal = async () => {
    if (!newPortalName.trim()) {
      toast.error('Please enter a portal name');
      return;
    }

    try {
      await menusService.create({
        portal: newPortalName.trim(),
        menu_structure: {},
        description: '',
        isActive: true,
      });
      toast.success('Portal created successfully');
      setIsAddPortalOpen(false);
      setNewPortalName('');
      fetchPortals();
      setSelectedPortal(newPortalName.trim());
    } catch (error: any) {
      console.error('Failed to create portal:', error);
      toast.error(error?.response?.data?.message || 'Failed to create portal');
    }
  };

  // Features modal functions
  const openFeaturesModal = (key: string, item: MenuItemNode, parentKey?: string) => {
    setFeaturesMenuKey(key);
    setFeaturesParentKey(parentKey);
    setCurrentFeatures(item.features || []);
    setNewFeature('');
    setIsFeaturesModalOpen(true);
  };

  const closeFeaturesModal = () => {
    setIsFeaturesModalOpen(false);
    setFeaturesMenuKey('');
    setFeaturesParentKey(undefined);
    setCurrentFeatures([]);
    setNewFeature('');
  };

  const handleAddFeature = () => {
    if (!newFeature.trim()) return;
    if (currentFeatures.includes(newFeature.trim())) {
      toast.error('Feature already exists');
      return;
    }
    setCurrentFeatures([...currentFeatures, newFeature.trim()]);
    setNewFeature('');
  };

  const handleRemoveFeature = (feature: string) => {
    setCurrentFeatures(currentFeatures.filter((f) => f !== feature));
  };

  const handleSaveFeatures = async () => {
    if (!selectedPortal || !featuresMenuKey) return;

    try {
      // Build full path key
      const fullKey = featuresParentKey ? `${featuresParentKey}.${featuresMenuKey}` : featuresMenuKey;

      // Get the current menu item using the nested helper
      const item = getNestedItem(fullKey) || { label: '' };

      // Get the path
      const path = menuPaths[fullKey] || '';

      // Save with updated features
      const menuItemToSave: MenuItemNode = {
        label: item.label,
        icon: item.icon || undefined,
        path: path,
        features: currentFeatures.length > 0 ? currentFeatures : undefined,
        children: item.children,
      };

      await menusService.addMenuItem(
        selectedPortal,
        featuresMenuKey,
        menuItemToSave,
        featuresParentKey,
      );

      toast.success('Features updated successfully');
      closeFeaturesModal();
      fetchPortalData(selectedPortal);
    } catch (error) {
      console.error('Failed to save features:', error);
      toast.error('Failed to save features');
    }
  };

  const handleSubmit = async () => {
    if (!formData.label.trim() || !formData.path.trim()) {
      toast.error('Please fill in Label and Path');
      return;
    }

    if (!selectedPortal) {
      toast.error('Please select a portal first');
      return;
    }

    try {
      if (editingItem) {
        // Get existing item to preserve features and children using nested helper
        const fullKey = editingItem.parentKey
          ? `${editingItem.parentKey}.${editingItem.key}`
          : editingItem.key;
        const existingItem = getNestedItem(fullKey);

        // Update existing item
        const menuItemToSave: MenuItemNode = {
          label: formData.label,
          icon: formData.icon || undefined,
          path: formData.path,
          features: existingItem?.features,
          children: existingItem?.children,
        };

        await menusService.addMenuItem(
          selectedPortal,
          editingItem.key,
          menuItemToSave,
          editingItem.parentKey || undefined,
        );
        toast.success('Menu updated successfully');
      } else {
        // Create new item
        const itemKey = formData.label.trim().toLowerCase().replace(/\s+/g, '_');
        const menuItemToSave: MenuItemNode = {
          label: formData.label,
          icon: formData.icon || undefined,
          path: formData.path,
        };

        await menusService.addMenuItem(
          selectedPortal,
          itemKey,
          menuItemToSave,
          formData.parentKey || undefined,
        );
        toast.success('Menu created successfully');
      }

      closeModal();
      fetchPortalData(selectedPortal);
    } catch (error) {
      console.error('Failed to save menu item:', error);
      toast.error('Failed to save menu item');
    }
  };

  const handleDelete = async (itemKey: string, parentKey?: string) => {
    if (!confirm('Are you sure you want to delete this menu?')) return;

    try {
      await menusService.removeMenuItem(selectedPortal, itemKey, parentKey);
      toast.success('Menu deleted successfully');
      fetchPortalData(selectedPortal);
    } catch (error) {
      console.error('Failed to delete menu item:', error);
      toast.error('Failed to delete menu item');
    }
  };

  const toggleExpanded = (key: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedItems(newExpanded);
  };

  const getPath = (itemKey: string, parentKey?: string): string => {
    const pathKey = parentKey ? `${parentKey}.${itemKey}` : itemKey;
    return menuPaths[pathKey] || '';
  };

  // Helper to get nested item by dot-notation path
  const getNestedItem = (path: string): MenuItemNode | undefined => {
    const keys = path.split('.');
    let current: any = menuStructure;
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
  };

  // Get flat list of all menu items for dropdown (including nested)
  const getParentOptions = () => {
    const options: { key: string; label: string }[] = [];

    const collectItems = (items: { [key: string]: MenuItemNode }, prefix: string = '', depth: number = 0) => {
      Object.entries(items).forEach(([key, item]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        const indent = '  '.repeat(depth);
        options.push({ key: fullKey, label: `${indent}${item.label}` });
        if (item.children && Object.keys(item.children).length > 0) {
          collectItems(item.children, fullKey, depth + 1);
        }
      });
    };

    collectItems(menuStructure);
    return options;
  };

  // Handle adding child to a nested item
  const openAddChildModal = (parentKey: string) => {
    resetForm();
    setFormData((prev) => ({ ...prev, parentKey }));
    setEditingItem(null);
    setIsAddMenuOpen(true);
  };

  // Render children recursively
  const renderChildren = (children: { [key: string]: MenuItemNode }, parentKey: string, depth: number = 1) => {
    return Object.entries(children).map(([key, child]) => {
      const fullKey = `${parentKey}.${key}`;
      const childPath = getPath(key, parentKey);
      const hasChildren = child.children && Object.keys(child.children).length > 0;
      const childCount = hasChildren ? Object.keys(child.children!).length : 0;
      const featureCount = child.features?.length || 0;
      const isExpanded = expandedItems.has(fullKey);

      return (
        <div key={key} className="ml-8 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
          <div className="flex items-center gap-3 py-3 group">
            {/* Expand/Collapse Button */}
            <button
              onClick={() => (hasChildren || featureCount > 0) && toggleExpanded(fullKey)}
              className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                hasChildren || featureCount > 0
                  ? 'bg-emerald-100 dark:bg-emerald-900/50 hover:bg-emerald-200 dark:hover:bg-emerald-900/70 cursor-pointer'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
            >
              {hasChildren || featureCount > 0 ? (
                isExpanded ? (
                  <ChevronDown className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <ChevronRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                )
              ) : (
                <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-600" />
              )}
            </button>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
              <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900 dark:text-white">{child.label}</span>
                {child.icon && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">{child.icon}</span>
                )}
              </div>
              {childPath && (
                <p className="text-sm text-gray-500 dark:text-gray-400">{childPath}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {childCount > 0 && (
                <span className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full">
                  {childCount} children
                </span>
              )}
              {featureCount > 0 && (
                <span className="px-2 py-1 text-xs bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 rounded-full">
                  {featureCount} features
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => openFeaturesModal(key, child, parentKey)}
                className="p-1.5 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                title="Manage Features"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => openAddChildModal(fullKey)}
                className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                title="Add Child"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => openEditModal(key, child, parentKey)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
                title="Edit"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(key, parentKey)}
                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Expanded Section - Features & Children */}
          {isExpanded && (hasChildren || featureCount > 0) && (
            <div className="pb-2">
              {/* Features Display */}
              {featureCount > 0 && (
                <div className="ml-6 mb-2 p-2 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Features:</p>
                  <div className="flex flex-wrap gap-1">
                    {child.features?.map((feature) => (
                      <span
                        key={feature}
                        className="px-2 py-0.5 text-xs bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {/* Nested Children */}
              {hasChildren && renderChildren(child.children!, fullKey, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Settings2 className="w-5 h-5 text-white" />
            </div>
            Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 ml-13">
            Manage menus and platform configurations
          </p>
        </div>
        <button
          onClick={openAddModal}
          disabled={!selectedPortal}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-lg font-medium transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
          Add Menu
        </button>
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 shadow-sm">
        {/* Tab Header */}
        <div className="flex items-center gap-2 p-2 border-b border-gray-200 dark:border-emerald-900/50">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md">
            <Layers className="w-4 h-4" />
            Menus & Features
          </div>
        </div>

        <div className="p-6">
          {/* Portal Selector */}
          <div className="mb-6">
            <div className="flex items-center gap-4">
              <select
                value={selectedPortal}
                onChange={(e) => setSelectedPortal(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white font-medium min-w-[200px]"
              >
                {portals.length === 0 ? (
                  <option value="">No portals available</option>
                ) : (
                  <>
                    <option value="" disabled>Select Portal</option>
                    {portals.map((portal) => (
                      <option key={portal} value={portal}>
                        {portal}
                      </option>
                    ))}
                  </>
                )}
              </select>
              <button
                onClick={() => setIsAddPortalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 border border-emerald-500 text-emerald-600 dark:text-emerald-400 rounded-lg font-medium hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Portal
              </button>
            </div>
          </div>

          {/* Menu List Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-200 dark:border-emerald-700 flex items-center justify-center">
              <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Manage Menus & Features
            </h2>
          </div>

              {/* Menu Items List */}
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-emerald-500 border-r-transparent"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
                  </div>
                </div>
              ) : Object.keys(menuStructure).length === 0 ? (
                <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                  {selectedPortal
                    ? 'No menu items found. Click "Add Menu" to create one.'
                    : 'Select a portal to manage menus.'}
                </div>
              ) : (
                <div className="space-y-1">
                  {Object.entries(menuStructure).map(([key, item]) => {
                    const itemPath = getPath(key);
                    const hasChildren = item.children && Object.keys(item.children).length > 0;
                    const childCount = hasChildren ? Object.keys(item.children!).length : 0;
                    const featureCount = item.features?.length || 0;
                    const isExpanded = expandedItems.has(key);

                    return (
                      <div key={key} className="border-b border-gray-100 dark:border-emerald-900/30 last:border-0">
                        <div className="flex items-center gap-3 py-3 group">
                          <button
                            onClick={() => (hasChildren || featureCount > 0) && toggleExpanded(key)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              hasChildren || featureCount > 0
                                ? 'bg-emerald-100 dark:bg-emerald-900/50 hover:bg-emerald-200 dark:hover:bg-emerald-900/70 cursor-pointer'
                                : 'bg-gray-100 dark:bg-gray-800'
                            }`}
                          >
                            {hasChildren || featureCount > 0 ? (
                              isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              )
                            ) : (
                              <div className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-600" />
                            )}
                          </button>
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-200 dark:border-emerald-700 flex items-center justify-center">
                            <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900 dark:text-white">{item.label}</span>
                              {item.icon && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">{item.icon}</span>
                              )}
                            </div>
                            {itemPath && (
                              <p className="text-sm text-gray-500 dark:text-gray-400">{itemPath}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {childCount > 0 && (
                              <span className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full">
                                {childCount} children
                              </span>
                            )}
                            {featureCount > 0 && (
                              <span className="px-2 py-1 text-xs bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 rounded-full">
                                {featureCount} features
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openFeaturesModal(key, item)}
                              className="p-2 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                              title="Manage Features"
                            >
                              <Grid3X3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                resetForm();
                                setFormData((prev) => ({ ...prev, parentKey: key }));
                                setEditingItem(null);
                                setIsAddMenuOpen(true);
                              }}
                              className="p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                              title="Add child"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openEditModal(key, item)}
                              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(key)}
                              className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Expanded Section - Children & Features */}
                        {isExpanded && (hasChildren || featureCount > 0) && (
                          <div className="pb-2">
                            {/* Features Display */}
                            {featureCount > 0 && (
                              <div className="ml-12 mb-2 p-3 bg-gray-50 dark:bg-emerald-900/20 rounded-lg">
                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Features:</p>
                                <div className="flex flex-wrap gap-2">
                                  {item.features?.map((feature) => (
                                    <span
                                      key={feature}
                                      className="px-2 py-1 text-xs bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full"
                                    >
                                      {feature}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            {/* Children */}
                            {hasChildren && renderChildren(item.children!, key)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
        </div>
      </div>

      {/* Add/Edit Menu Modal */}
      {isAddMenuOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#0f2518] rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden border dark:border-emerald-900/50">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-emerald-900/50 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingItem ? 'Edit Menu' : 'Add Menu'}
              </h3>
              <button
                onClick={closeModal}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Label *
                  </label>
                  <input
                    type="text"
                    value={formData.label}
                    onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="e.g., Dashboard"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Path *
                  </label>
                  <input
                    type="text"
                    value={formData.path}
                    onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="e.g., /dashboard"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Icon
                  </label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="e.g., Home, Settings"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Parent
                  </label>
                  <select
                    value={formData.parentKey}
                    onChange={(e) => setFormData({ ...formData, parentKey: e.target.value })}
                    disabled={!!editingItem}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white disabled:opacity-50"
                  >
                    <option value="">No Parent (Root Level)</option>
                    {getParentOptions().map((option) => (
                      <option key={option.key} value={option.key}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-emerald-900/30 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors"
                >
                  {editingItem ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Modal */}
      {isFeaturesModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#0f2518] rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden border dark:border-emerald-900/50">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-emerald-900/50 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Manage Features
              </h3>
              <button
                onClick={closeFeaturesModal}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Add Feature Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Add Feature
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddFeature()}
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="e.g., view, create, edit, delete"
                  />
                  <button
                    onClick={handleAddFeature}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Current Features */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Current Features ({currentFeatures.length})
                </label>
                {currentFeatures.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">No features added yet</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {currentFeatures.map((feature) => (
                      <span
                        key={feature}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded-full text-sm"
                      >
                        {feature}
                        <button
                          onClick={() => handleRemoveFeature(feature)}
                          className="ml-1 hover:text-red-500 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={closeFeaturesModal}
                  className="flex-1 px-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-emerald-900/30 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveFeatures}
                  className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors"
                >
                  Save Features
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Portal Modal */}
      {isAddPortalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#0f2518] rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden border dark:border-emerald-900/50">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-emerald-900/50 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Add New Portal
              </h3>
              <button
                onClick={() => {
                  setIsAddPortalOpen(false);
                  setNewPortalName('');
                }}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Portal Name *
                </label>
                <input
                  type="text"
                  value={newPortalName}
                  onChange={(e) => setNewPortalName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddPortal()}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g., Patient, Doctor, Hospital"
                  autoFocus
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setIsAddPortalOpen(false);
                    setNewPortalName('');
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-emerald-900/30 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddPortal}
                  className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors"
                >
                  Create Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
