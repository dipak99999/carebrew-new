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
  ToggleLeft,
  ToggleRight,
  DollarSign,
  Link2,
  Mail,
  MessageSquare,
  Search,
  RefreshCw,
  Check,
  AlertTriangle,
  Globe,
  Database,
  Webhook,
  Send,
  FileText,
  Clock,
  Zap,
  GripVertical,
} from 'lucide-react';
import { toast } from 'sonner';
import { menusService, PortalMenu, MenuStructure, MenuItemNode } from '@/services/menus.service';

type TabType = 'menus' | 'feature-flags' | 'pricing' | 'integration' | 'templates';

// Sample data generators
const generateFeatureFlags = () => [
  { id: '1', name: 'Dark Mode', key: 'dark_mode', enabled: true, category: 'UI', description: 'Enable dark mode theme across all portals', lastModified: '2024-03-20', modifiedBy: 'Admin' },
  { id: '2', name: 'Two-Factor Authentication', key: '2fa_enabled', enabled: true, category: 'Security', description: 'Require 2FA for all users', lastModified: '2024-03-19', modifiedBy: 'Admin' },
  { id: '3', name: 'Beta Features', key: 'beta_features', enabled: false, category: 'Features', description: 'Enable experimental features', lastModified: '2024-03-18', modifiedBy: 'Admin' },
  { id: '4', name: 'Blockchain Integration', key: 'blockchain_enabled', enabled: true, category: 'Integration', description: 'Enable blockchain transaction logging', lastModified: '2024-03-17', modifiedBy: 'Admin' },
  { id: '5', name: 'AI Recommendations', key: 'ai_recommendations', enabled: false, category: 'AI', description: 'Enable AI-powered treatment recommendations', lastModified: '2024-03-16', modifiedBy: 'Admin' },
  { id: '6', name: 'Real-time Notifications', key: 'realtime_notifications', enabled: true, category: 'Notifications', description: 'Enable real-time push notifications', lastModified: '2024-03-15', modifiedBy: 'Admin' },
  { id: '7', name: 'Multi-language Support', key: 'multi_lang', enabled: true, category: 'Localization', description: 'Enable multi-language support', lastModified: '2024-03-14', modifiedBy: 'Admin' },
  { id: '8', name: 'Video Consultations', key: 'video_consult', enabled: true, category: 'Features', description: 'Enable video consultation feature', lastModified: '2024-03-13', modifiedBy: 'Admin' },
];

const generatePricingTiers = () => [
  { id: '1', name: 'Starter', type: 'Hospital', monthlyFee: 499, transactionFee: 2.5, features: ['Up to 50 users', 'Basic analytics', 'Email support'], status: 'active' },
  { id: '2', name: 'Professional', type: 'Hospital', monthlyFee: 999, transactionFee: 2.0, features: ['Up to 200 users', 'Advanced analytics', 'Priority support', 'API access'], status: 'active' },
  { id: '3', name: 'Enterprise', type: 'Hospital', monthlyFee: 2499, transactionFee: 1.5, features: ['Unlimited users', 'Custom analytics', '24/7 support', 'Full API access', 'Custom integrations'], status: 'active' },
  { id: '4', name: 'Basic', type: 'Agency', monthlyFee: 299, transactionFee: 3.0, features: ['Up to 25 users', 'Basic reporting', 'Email support'], status: 'active' },
  { id: '5', name: 'Growth', type: 'Agency', monthlyFee: 599, transactionFee: 2.5, features: ['Up to 100 users', 'Advanced reporting', 'Priority support'], status: 'active' },
  { id: '6', name: 'Scale', type: 'Agency', monthlyFee: 1299, transactionFee: 2.0, features: ['Unlimited users', 'Custom reporting', '24/7 support', 'API access'], status: 'active' },
];

const generateIntegrations = () => [
  { id: '1', name: 'Stripe', type: 'Payment', status: 'connected', apiKey: 'sk_live_***...abc', lastSync: '2024-03-20 14:30', description: 'Payment processing gateway' },
  { id: '2', name: 'Twilio', type: 'SMS', status: 'connected', apiKey: 'AC***...xyz', lastSync: '2024-03-20 14:25', description: 'SMS and voice communication' },
  { id: '3', name: 'SendGrid', type: 'Email', status: 'connected', apiKey: 'SG.***...def', lastSync: '2024-03-20 14:20', description: 'Transactional email service' },
  { id: '4', name: 'AWS S3', type: 'Storage', status: 'connected', apiKey: 'AKIA***...ghi', lastSync: '2024-03-20 14:15', description: 'File storage and CDN' },
  { id: '5', name: 'Google Maps', type: 'Maps', status: 'connected', apiKey: 'AIza***...jkl', lastSync: '2024-03-20 14:10', description: 'Location services' },
  { id: '6', name: 'Zoom', type: 'Video', status: 'disconnected', apiKey: '', lastSync: 'Never', description: 'Video consultation platform' },
  { id: '7', name: 'Salesforce', type: 'CRM', status: 'pending', apiKey: 'SF***...mno', lastSync: '2024-03-19 10:00', description: 'Customer relationship management' },
  { id: '8', name: 'Slack', type: 'Notification', status: 'connected', apiKey: 'xoxb-***...pqr', lastSync: '2024-03-20 14:05', description: 'Team notifications' },
];

const generateEmailTemplates = () => [
  { id: '1', name: 'Welcome Email', type: 'email', trigger: 'user_registration', subject: 'Welcome to CareBrew!', status: 'active', lastModified: '2024-03-18' },
  { id: '2', name: 'Password Reset', type: 'email', trigger: 'password_reset', subject: 'Reset Your Password', status: 'active', lastModified: '2024-03-17' },
  { id: '3', name: 'Appointment Confirmation', type: 'email', trigger: 'appointment_booked', subject: 'Appointment Confirmed', status: 'active', lastModified: '2024-03-16' },
  { id: '4', name: 'Appointment Reminder', type: 'sms', trigger: 'appointment_reminder', subject: 'Reminder: Your appointment is tomorrow', status: 'active', lastModified: '2024-03-15' },
  { id: '5', name: 'Treatment Complete', type: 'email', trigger: 'treatment_complete', subject: 'Your Treatment Summary', status: 'active', lastModified: '2024-03-14' },
  { id: '6', name: 'Invoice Generated', type: 'email', trigger: 'invoice_created', subject: 'New Invoice Available', status: 'active', lastModified: '2024-03-13' },
  { id: '7', name: 'OTP Verification', type: 'sms', trigger: 'otp_send', subject: 'Your verification code is: {{otp}}', status: 'active', lastModified: '2024-03-12' },
  { id: '8', name: 'Account Suspended', type: 'email', trigger: 'account_suspended', subject: 'Account Suspended Notice', status: 'inactive', lastModified: '2024-03-11' },
];

export function SystemConfiguration() {
  const [activeTab, setActiveTab] = useState<TabType>('menus');
  const [searchQuery, setSearchQuery] = useState('');

  // Menus & Features state (existing)
  const [portals, setPortals] = useState<string[]>([]);
  const [selectedPortal, setSelectedPortal] = useState<string>('');
  const [portalData, setPortalData] = useState<PortalMenu | null>(null);
  const [menuStructure, setMenuStructure] = useState<MenuStructure>({});
  const [menuKeys, setMenuKeys] = useState<string[]>([]); // Ordered keys for menu items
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

  // New tabs data
  const [featureFlags, setFeatureFlags] = useState(generateFeatureFlags());
  const [pricingTiers] = useState(generatePricingTiers());
  const [integrations, setIntegrations] = useState(generateIntegrations());
  const [templates] = useState(generateEmailTemplates());

  // Drag and drop state
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOverItem, setDragOverItem] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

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
      const structure = data.menu_structure || {};
      setMenuStructure(structure);
      // Use menu_order if available, otherwise fall back to Object.keys
      if (data.menu_order && Array.isArray(data.menu_order) && data.menu_order.length > 0) {
        // Include any keys that aren't in menu_order (for backwards compatibility)
        setMenuKeys([...data.menu_order, ...Object.keys(structure).filter(k => !data.menu_order!.includes(k))]);
      } else {
        setMenuKeys(Object.keys(structure));
      }
    } catch (error) {
      console.error('Failed to fetch portal data:', error);
      setMenuStructure({});
      setMenuKeys([]);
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
    setFormData({
      label: item.label,
      path: item.path || '',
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
      const fullKey = featuresParentKey ? `${featuresParentKey}.${featuresMenuKey}` : featuresMenuKey;
      const item = getNestedItem(fullKey) || { label: '' };
      const path = item.path || '';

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
        const fullKey = editingItem.parentKey
          ? `${editingItem.parentKey}.${editingItem.key}`
          : editingItem.key;
        const existingItem = getNestedItem(fullKey);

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

  const openAddChildModal = (parentKey: string) => {
    resetForm();
    setFormData((prev) => ({ ...prev, parentKey }));
    setEditingItem(null);
    setIsAddMenuOpen(true);
  };

  // Toggle feature flag
  const toggleFeatureFlag = (id: string) => {
    setFeatureFlags(prev => prev.map(flag =>
      flag.id === id ? { ...flag, enabled: !flag.enabled, lastModified: new Date().toISOString().split('T')[0] } : flag
    ));
    const flag = featureFlags.find(f => f.id === id);
    toast.success(`${flag?.name} has been ${flag?.enabled ? 'disabled' : 'enabled'}`);
  };

  // Toggle integration connection
  const toggleIntegration = (id: string) => {
    setIntegrations(prev => prev.map(int => {
      if (int.id === id) {
        const newStatus = int.status === 'connected' ? 'disconnected' : 'connected';
        return { ...int, status: newStatus, lastSync: newStatus === 'connected' ? new Date().toISOString().replace('T', ' ').slice(0, 16) : 'Never' };
      }
      return int;
    }));
    const integration = integrations.find(i => i.id === id);
    toast.success(`${integration?.name} has been ${integration?.status === 'connected' ? 'disconnected' : 'connected'}`);
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, key: string) => {
    setDraggedItem(key);
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', key);
    // Add a slight delay to show the drag visual
    setTimeout(() => {
      const element = e.target as HTMLElement;
      element.style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedItem(null);
    setDragOverItem(null);
    setIsDragging(false);
    const element = e.target as HTMLElement;
    element.style.opacity = '1';
  };

  const handleDragOver = (e: React.DragEvent, key: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (key !== draggedItem) {
      setDragOverItem(key);
    }
  };

  const handleDragLeave = () => {
    setDragOverItem(null);
  };

  const handleDrop = async (e: React.DragEvent, targetKey: string, parentKey?: string) => {
    e.preventDefault();

    if (!draggedItem || draggedItem === targetKey || !selectedPortal) {
      setDraggedItem(null);
      setDragOverItem(null);
      setIsDragging(false);
      return;
    }

    try {
      // Get current keys in order
      let currentKeys: string[];
      if (parentKey) {
        const parent = getNestedItem(parentKey);
        currentKeys = parent?.children ? Object.keys(parent.children) : [];
      } else {
        // Use menuKeys state for root level (preserves order)
        currentKeys = [...menuKeys];
      }

      // Calculate new order
      const draggedIndex = currentKeys.indexOf(draggedItem);
      const targetIndex = currentKeys.indexOf(targetKey);

      if (draggedIndex === -1 || targetIndex === -1) {
        return;
      }

      // Remove dragged item and insert at new position
      const newKeys = [...currentKeys];
      newKeys.splice(draggedIndex, 1);
      newKeys.splice(targetIndex, 0, draggedItem);

      // Optimistically update UI immediately
      if (!parentKey) {
        setMenuKeys(newKeys);
      }

      // Call API to reorder (persist to database)
      console.log('Reordering with keys:', newKeys);
      await menusService.reorderMenuItems(selectedPortal, newKeys, parentKey);

      toast.success('Menu order updated successfully');
    } catch (error) {
      console.error('Failed to reorder menu items:', error);
      toast.error('Failed to update menu order');
    } finally {
      setDraggedItem(null);
      setDragOverItem(null);
      setIsDragging(false);
    }
  };

  const tabs = [
    { id: 'menus' as TabType, label: 'Menus & Features', icon: Layers },
    { id: 'feature-flags' as TabType, label: 'Feature Flags', icon: ToggleLeft },
    { id: 'pricing' as TabType, label: 'Pricing Configuration', icon: DollarSign },
    { id: 'integration' as TabType, label: 'Integration Management', icon: Link2 },
    { id: 'templates' as TabType, label: 'Email/SMS Templates', icon: Mail },
  ];

  // Render children recursively
  const renderChildren = (children: { [key: string]: MenuItemNode }, parentKey: string, depth: number = 1) => {
    return Object.entries(children).map(([key, child]) => {
      const fullKey = `${parentKey}.${key}`;
      const childPath = child.path || '';
      const hasChildren = child.children && Object.keys(child.children).length > 0;
      const childCount = hasChildren ? Object.keys(child.children!).length : 0;
      const featureCount = child.features?.length || 0;
      const isExpanded = expandedItems.has(fullKey);

      return (
        <div
          key={key}
          className={`ml-8 border-l-2 border-gray-200 dark:border-gray-700 pl-4 transition-all duration-200 ${
            dragOverItem === key ? 'border-t-2 border-t-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : ''
          } ${draggedItem === key ? 'opacity-50' : ''}`}
          draggable
          onDragStart={(e) => {
            e.stopPropagation();
            handleDragStart(e, key);
          }}
          onDragEnd={handleDragEnd}
          onDragOver={(e) => {
            e.stopPropagation();
            handleDragOver(e, key);
          }}
          onDragLeave={handleDragLeave}
          onDrop={(e) => {
            e.stopPropagation();
            handleDrop(e, key, parentKey);
          }}
        >
          <div className="flex items-center gap-3 py-3 group">
            {/* Drag Handle */}
            <div className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
              <GripVertical className="w-4 h-4" />
            </div>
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

          {isExpanded && (hasChildren || featureCount > 0) && (
            <div className="pb-2">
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
              {hasChildren && renderChildren(child.children!, fullKey, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  // Render Menus & Features Tab (existing functionality)
  const renderMenusTab = () => (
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
      ) : menuKeys.length === 0 ? (
        <div className="py-12 text-center text-gray-500 dark:text-gray-400">
          {selectedPortal
            ? 'No menu items found. Click "Add Menu" to create one.'
            : 'Select a portal to manage menus.'}
        </div>
      ) : (
        <div className="space-y-1">
          {menuKeys.map((key) => {
            const item = menuStructure[key];
            if (!item) return null;
            const itemPath = item.path || '';
            const hasChildren = item.children && Object.keys(item.children).length > 0;
            const childCount = hasChildren ? Object.keys(item.children!).length : 0;
            const featureCount = item.features?.length || 0;
            const isExpanded = expandedItems.has(key);

            return (
              <div
                key={key}
                className={`border-b border-gray-100 dark:border-emerald-900/30 last:border-0 transition-all duration-200 ${
                  dragOverItem === key ? 'border-t-2 border-t-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : ''
                } ${draggedItem === key ? 'opacity-50' : ''}`}
                draggable
                onDragStart={(e) => handleDragStart(e, key)}
                onDragEnd={handleDragEnd}
                onDragOver={(e) => handleDragOver(e, key)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, key)}
              >
                <div className="flex items-center gap-3 py-3 group">
                  {/* Drag Handle */}
                  <div className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    <GripVertical className="w-5 h-5" />
                  </div>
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

                {isExpanded && (hasChildren || featureCount > 0) && (
                  <div className="pb-2">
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
                    {hasChildren && renderChildren(item.children!, key)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // Render Feature Flags Tab
  const renderFeatureFlagsTab = () => {
    const filteredFlags = featureFlags.filter(flag =>
      flag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flag.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flag.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const categories = [...new Set(featureFlags.map(f => f.category))];

    return (
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <ToggleRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{featureFlags.filter(f => f.enabled).length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Enabled</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-500/20 flex items-center justify-center">
                <ToggleLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{featureFlags.filter(f => !f.enabled).length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Disabled</p>
              </div>
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{categories.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Categories</p>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{featureFlags.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Flags</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search feature flags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Feature Flags List */}
        <div className="space-y-3">
          {filteredFlags.map((flag) => (
            <div key={flag.id} className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium text-gray-900 dark:text-white">{flag.name}</h3>
                    <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                      {flag.category}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{flag.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                    <span>Key: <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">{flag.key}</code></span>
                    <span>Modified: {flag.lastModified}</span>
                    <span>By: {flag.modifiedBy}</span>
                  </div>
                </div>
                <button
                  onClick={() => toggleFeatureFlag(flag.id)}
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    flag.enabled ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      flag.enabled ? 'left-8' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render Pricing Configuration Tab
  const renderPricingTab = () => {
    const hospitalTiers = pricingTiers.filter(t => t.type === 'Hospital');
    const agencyTiers = pricingTiers.filter(t => t.type === 'Agency');

    return (
      <div className="p-6">
        {/* Hospital Pricing */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-500" />
            Hospital Subscription Tiers
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hospitalTiers.map((tier) => (
              <div key={tier.id} className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl p-5 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">{tier.name}</h4>
                  <span className="px-2 py-1 text-xs rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                    {tier.status}
                  </span>
                </div>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">${tier.monthlyFee}</span>
                  <span className="text-gray-500 dark:text-gray-400">/month</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Transaction Fee: {tier.transactionFee}%
                </p>
                <ul className="space-y-2">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Check className="w-4 h-4 text-emerald-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button className="w-full mt-4 px-4 py-2 border border-emerald-500 text-emerald-600 dark:text-emerald-400 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors">
                  Edit Tier
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Agency Pricing */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-500" />
            Agency Subscription Tiers
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {agencyTiers.map((tier) => (
              <div key={tier.id} className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl p-5 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">{tier.name}</h4>
                  <span className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                    {tier.status}
                  </span>
                </div>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">${tier.monthlyFee}</span>
                  <span className="text-gray-500 dark:text-gray-400">/month</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Transaction Fee: {tier.transactionFee}%
                </p>
                <ul className="space-y-2">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Check className="w-4 h-4 text-blue-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button className="w-full mt-4 px-4 py-2 border border-blue-500 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors">
                  Edit Tier
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Render Integration Management Tab
  const renderIntegrationTab = () => {
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'connected': return 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300';
        case 'disconnected': return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
        case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300';
        default: return 'bg-gray-100 text-gray-700';
      }
    };

    const getTypeIcon = (type: string) => {
      switch (type) {
        case 'Payment': return <DollarSign className="w-5 h-5" />;
        case 'SMS': return <MessageSquare className="w-5 h-5" />;
        case 'Email': return <Mail className="w-5 h-5" />;
        case 'Storage': return <Database className="w-5 h-5" />;
        case 'Maps': return <Globe className="w-5 h-5" />;
        case 'Video': return <Zap className="w-5 h-5" />;
        case 'CRM': return <Webhook className="w-5 h-5" />;
        case 'Notification': return <Send className="w-5 h-5" />;
        default: return <Link2 className="w-5 h-5" />;
      }
    };

    return (
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{integrations.filter(i => i.status === 'connected').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Connected</p>
              </div>
            </div>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{integrations.filter(i => i.status === 'pending').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{integrations.filter(i => i.status === 'disconnected').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Disconnected</p>
              </div>
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Link2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{integrations.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
              </div>
            </div>
          </div>
        </div>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {integrations.map((integration) => (
            <div key={integration.id} className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    integration.status === 'connected' ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400' :
                    integration.status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-600 dark:text-yellow-400' :
                    'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                  }`}>
                    {getTypeIcon(integration.type)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{integration.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{integration.type}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(integration.status)}`}>
                  {integration.status}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{integration.description}</p>
              {integration.apiKey && (
                <p className="text-xs text-gray-400 mb-2">API Key: {integration.apiKey}</p>
              )}
              <p className="text-xs text-gray-400 mb-4">Last Sync: {integration.lastSync}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleIntegration(integration.id)}
                  className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    integration.status === 'connected'
                      ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50'
                      : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                  }`}
                >
                  {integration.status === 'connected' ? 'Disconnect' : 'Connect'}
                </button>
                <button className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-emerald-900/50 rounded-lg hover:bg-gray-50 dark:hover:bg-emerald-900/30 transition-colors">
                  Configure
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render Email/SMS Templates Tab
  const renderTemplatesTab = () => {
    const emailTemplates = templates.filter(t => t.type === 'email');
    const smsTemplates = templates.filter(t => t.type === 'sms');

    return (
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{emailTemplates.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Email Templates</p>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{smsTemplates.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">SMS Templates</p>
              </div>
            </div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{templates.filter(t => t.status === 'active').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-500/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{templates.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Templates</p>
              </div>
            </div>
          </div>
        </div>

        {/* Email Templates */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-500" />
            Email Templates
          </h3>
          <div className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-emerald-900/30">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Trigger</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Subject</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                {emailTemplates.map((template) => (
                  <tr key={template.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/20">
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-900 dark:text-white">{template.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-600 dark:text-gray-300">{template.trigger}</code>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{template.subject}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        template.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        {template.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-500">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SMS Templates */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-purple-500" />
            SMS Templates
          </h3>
          <div className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-emerald-900/30">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Trigger</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Message</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                {smsTemplates.map((template) => (
                  <tr key={template.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/20">
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-900 dark:text-white">{template.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-600 dark:text-gray-300">{template.trigger}</code>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">{template.subject}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        template.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        {template.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/30 text-purple-500">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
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
            System Configuration
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 ml-13">
            Configure system settings, features, and integrations
          </p>
        </div>
        {activeTab === 'menus' && (
          <button
            onClick={openAddModal}
            disabled={!selectedPortal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-lg font-medium transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            Add Menu
          </button>
        )}
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 shadow-sm">
        {/* Tab Header */}
        <div className="flex items-center gap-2 p-2 border-b border-gray-200 dark:border-emerald-900/50 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSearchQuery(''); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-emerald-900/30'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'menus' && renderMenusTab()}
        {activeTab === 'feature-flags' && renderFeatureFlagsTab()}
        {activeTab === 'pricing' && renderPricingTab()}
        {activeTab === 'integration' && renderIntegrationTab()}
        {activeTab === 'templates' && renderTemplatesTab()}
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
