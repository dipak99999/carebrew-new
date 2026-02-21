import { useState, useEffect } from 'react';
import { contentService, Specialty, Accreditation } from '@/services/content.service';
import { toast } from 'sonner';
import {
  Stethoscope, Award, Plus, Pencil, Trash2, X, Check,
  Loader2, RefreshCw, ToggleLeft, ToggleRight, Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

type Tab = 'specialties' | 'accreditations';

export function ContentManagement() {
  const [tab, setTab] = useState<Tab>('specialties');
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [accreditations, setAccreditations] = useState<Accreditation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [specs, accs] = await Promise.all([
        contentService.getSpecialties().catch(() => []),
        contentService.getAccreditations().catch(() => []),
      ]);
      setSpecialties(Array.isArray(specs) ? specs : []);
      setAccreditations(Array.isArray(accs) ? accs : []);
    } catch (error) {
      toast.error('Failed to load content data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    if (tab === 'specialties') {
      setFormData({ name: '', slug: '', description: '', icon: '', isActive: true, displayOrder: 0 });
    } else {
      setFormData({ name: '', code: '', description: '', logoUrl: '', issuingOrganization: '', isActive: true, displayOrder: 0 });
    }
    setShowModal(true);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({ ...item });
    setShowModal(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (tab === 'specialties') {
        if (!formData.name) { toast.error('Name is required'); setIsSaving(false); return; }
        const slug = formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-');
        const payload = { ...formData, slug };
        if (editingItem) {
          await contentService.updateSpecialty(editingItem.id, payload);
          toast.success('Specialty updated');
        } else {
          await contentService.createSpecialty(payload);
          toast.success('Specialty created');
        }
      } else {
        if (!formData.name || !formData.code) { toast.error('Name and code are required'); setIsSaving(false); return; }
        if (editingItem) {
          await contentService.updateAccreditation(editingItem.id, formData);
          toast.success('Accreditation updated');
        } else {
          await contentService.createAccreditation(formData);
          toast.success('Accreditation created');
        }
      }
      setShowModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      if (tab === 'specialties') {
        await contentService.deleteSpecialty(id);
        toast.success('Specialty deleted');
      } else {
        await contentService.deleteAccreditation(id);
        toast.success('Accreditation deleted');
      }
      fetchData();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const filteredSpecialties = specialties.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredAccreditations = accreditations.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) || a.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Content Management</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Manage specialties and accreditations</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} className="flex items-center gap-2 rounded-md border border-gray-300 dark:border-emerald-900/50 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-emerald-900/20 dark:text-gray-300">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <Button onClick={openCreateModal} className="flex items-center gap-2 bg-emerald-600 text-white hover:bg-emerald-700">
            <Plus className="h-4 w-4" /> Add {tab === 'specialties' ? 'Specialty' : 'Accreditation'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-emerald-900/30 rounded-lg p-1 w-fit">
        <button
          onClick={() => { setTab('specialties'); setSearch(''); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === 'specialties' ? 'bg-white dark:bg-[#0f2518] shadow text-emerald-600 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
        >
          <Stethoscope className="h-4 w-4" /> Specialties ({specialties.length})
        </button>
        <button
          onClick={() => { setTab('accreditations'); setSearch(''); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === 'accreditations' ? 'bg-white dark:bg-[#0f2518] shadow text-emerald-600 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
        >
          <Award className="h-4 w-4" /> Accreditations ({accreditations.length})
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full rounded-lg border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] py-2 pl-10 pr-4 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder={`Search ${tab}...`}
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        </div>
      ) : tab === 'specialties' ? (
        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-emerald-900/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Slug</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Description</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Order</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSpecialties.map(spec => (
                <tr key={spec.id} className="border-b border-gray-200 dark:border-emerald-900/30 hover:bg-gray-50 dark:hover:bg-emerald-900/20">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{spec.name}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{spec.slug}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-[200px] truncate">{spec.description}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${spec.isActive ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                      {spec.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-500 dark:text-gray-400">{spec.displayOrder}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEditModal(spec)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-emerald-900/30 text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(spec.id)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-emerald-900/30 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSpecialties.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No specialties found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-emerald-900/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Code</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Organization</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccreditations.map(acc => (
                <tr key={acc.id} className="border-b border-gray-200 dark:border-emerald-900/30 hover:bg-gray-50 dark:hover:bg-emerald-900/20">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{acc.name}</td>
                  <td className="px-4 py-3"><span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded text-xs font-medium">{acc.code}</span></td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{acc.issuingOrganization}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${acc.isActive ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                      {acc.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEditModal(acc)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-emerald-900/30 text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(acc.id)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-emerald-900/30 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredAccreditations.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">No accreditations found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#0f2518] p-6 shadow-xl border dark:border-emerald-900/50 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingItem ? 'Edit' : 'Create'} {tab === 'specialties' ? 'Specialty' : 'Accreditation'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-emerald-900/30 text-gray-500 dark:text-gray-400"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name *</label>
                <input type="text" value={formData.name || ''} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
              </div>

              {tab === 'specialties' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Slug</label>
                    <input type="text" value={formData.slug || ''} onChange={e => setFormData(p => ({ ...p, slug: e.target.value }))} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="auto-generated from name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Icon</label>
                    <input type="text" value={formData.icon || ''} onChange={e => setFormData(p => ({ ...p, icon: e.target.value }))} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="heart, brain, bone..." />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Code *</label>
                    <input type="text" value={formData.code || ''} onChange={e => setFormData(p => ({ ...p, code: e.target.value }))} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="JCI, NABH..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Issuing Organization</label>
                    <input type="text" value={formData.issuingOrganization || ''} onChange={e => setFormData(p => ({ ...p, issuingOrganization: e.target.value }))} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Logo URL</label>
                    <input type="text" value={formData.logoUrl || ''} onChange={e => setFormData(p => ({ ...p, logoUrl: e.target.value }))} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea value={formData.description || ''} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} rows={3} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Display Order</label>
                  <input type="number" value={formData.displayOrder || 0} onChange={e => setFormData(p => ({ ...p, displayOrder: parseInt(e.target.value) || 0 }))} className="w-full rounded-md border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] px-3 py-2 text-gray-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => setFormData(p => ({ ...p, isActive: !p.isActive }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md border transition-all ${formData.isActive ? 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-700 dark:text-green-400' : 'bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400'}`}
                  >
                    {formData.isActive ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                    {formData.isActive ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 rounded-md border border-gray-300 dark:border-emerald-900/50 px-4 py-2 hover:bg-gray-50 dark:hover:bg-emerald-900/20 text-gray-700 dark:text-gray-300">Cancel</button>
              <button onClick={handleSave} disabled={isSaving} className="flex-1 rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center gap-2">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {editingItem ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
