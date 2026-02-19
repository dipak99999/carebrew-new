import { useState } from 'react';
import {
  Sparkles,
  Search,
  ToggleLeft,
  ToggleRight,
  Shield,
  Bell,
  CreditCard,
  Mail,
  Globe,
  Smartphone,
  Cloud,
  Zap,
  Lock,
  Users,
  MessageSquare,
  Calendar,
} from 'lucide-react';

interface Feature {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  isEnabled: boolean;
  category: 'core' | 'security' | 'communication' | 'integration';
  isNew?: boolean;
  isBeta?: boolean;
}

const initialFeatures: Feature[] = [
  {
    id: '1',
    name: 'Two-Factor Authentication',
    description: 'Enable 2FA for all admin accounts',
    icon: Shield,
    isEnabled: true,
    category: 'security',
  },
  {
    id: '2',
    name: 'Email Notifications',
    description: 'Send email alerts for important events',
    icon: Mail,
    isEnabled: true,
    category: 'communication',
  },
  {
    id: '3',
    name: 'Push Notifications',
    description: 'Mobile push notifications for admins',
    icon: Bell,
    isEnabled: false,
    category: 'communication',
    isNew: true,
  },
  {
    id: '4',
    name: 'Payment Processing',
    description: 'Enable online payment collection',
    icon: CreditCard,
    isEnabled: true,
    category: 'core',
  },
  {
    id: '5',
    name: 'Multi-Language Support',
    description: 'Support for multiple languages',
    icon: Globe,
    isEnabled: false,
    category: 'core',
    isBeta: true,
  },
  {
    id: '6',
    name: 'Mobile App Access',
    description: 'Allow access via mobile applications',
    icon: Smartphone,
    isEnabled: true,
    category: 'integration',
  },
  {
    id: '7',
    name: 'Cloud Backup',
    description: 'Automatic cloud backup of data',
    icon: Cloud,
    isEnabled: true,
    category: 'security',
  },
  {
    id: '8',
    name: 'Real-Time Sync',
    description: 'Instant data synchronization',
    icon: Zap,
    isEnabled: true,
    category: 'core',
  },
  {
    id: '9',
    name: 'Advanced Encryption',
    description: 'End-to-end encryption for all data',
    icon: Lock,
    isEnabled: true,
    category: 'security',
  },
  {
    id: '10',
    name: 'User Activity Logs',
    description: 'Track all user activities',
    icon: Users,
    isEnabled: false,
    category: 'security',
  },
  {
    id: '11',
    name: 'In-App Chat',
    description: 'Built-in messaging between users',
    icon: MessageSquare,
    isEnabled: false,
    category: 'communication',
    isNew: true,
  },
  {
    id: '12',
    name: 'Appointment Scheduling',
    description: 'Advanced scheduling features',
    icon: Calendar,
    isEnabled: true,
    category: 'core',
  },
];

const categories = [
  { id: 'all', name: 'All Features' },
  { id: 'core', name: 'Core Features' },
  { id: 'security', name: 'Security' },
  { id: 'communication', name: 'Communication' },
  { id: 'integration', name: 'Integration' },
];

export function FeaturesManagement() {
  const [features, setFeatures] = useState<Feature[]>(initialFeatures);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredFeatures = features.filter((feature) => {
    const matchesSearch =
      feature.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || feature.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFeature = (id: string) => {
    setFeatures((items) =>
      items.map((item) =>
        item.id === id ? { ...item, isEnabled: !item.isEnabled } : item
      )
    );
  };

  const enabledCount = features.filter((f) => f.isEnabled).length;
  const totalCount = features.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            Features Management
          </h1>
          <p className="text-gray-500 mt-1 ml-13">
            Enable or disable platform features
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm text-emerald-700 font-medium">
            {enabledCount} of {totalCount} enabled
          </span>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === category.id
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFeatures.map((feature) => (
          <div
            key={feature.id}
            className={`bg-white rounded-xl border p-5 transition-all hover:shadow-md ${
              feature.isEnabled
                ? 'border-emerald-200 shadow-sm'
                : 'border-gray-200 opacity-75'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  feature.isEnabled
                    ? 'bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-200'
                    : 'bg-gray-100'
                }`}
              >
                <feature.icon
                  className={`w-6 h-6 ${
                    feature.isEnabled ? 'text-emerald-600' : 'text-gray-400'
                  }`}
                />
              </div>
              <div className="flex items-center gap-2">
                {feature.isNew && (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                    New
                  </span>
                )}
                {feature.isBeta && (
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                    Beta
                  </span>
                )}
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{feature.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{feature.description}</p>
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium px-2 py-1 rounded-full ${
                  feature.category === 'core'
                    ? 'bg-blue-100 text-blue-700'
                    : feature.category === 'security'
                    ? 'bg-purple-100 text-purple-700'
                    : feature.category === 'communication'
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-cyan-100 text-cyan-700'
                }`}
              >
                {feature.category.charAt(0).toUpperCase() + feature.category.slice(1)}
              </span>
              <button
                onClick={() => toggleFeature(feature.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  feature.isEnabled
                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {feature.isEnabled ? (
                  <>
                    <ToggleRight className="w-5 h-5" />
                    Enabled
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-5 h-5" />
                    Disabled
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() =>
              setFeatures((f) => f.map((item) => ({ ...item, isEnabled: true })))
            }
            className="px-4 py-2 bg-white border border-emerald-200 rounded-lg text-emerald-700 hover:bg-emerald-50 transition-colors text-sm font-medium"
          >
            Enable All
          </button>
          <button
            onClick={() =>
              setFeatures((f) => f.map((item) => ({ ...item, isEnabled: false })))
            }
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Disable All
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-lg transition-all text-sm font-medium shadow-lg shadow-emerald-500/20">
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
