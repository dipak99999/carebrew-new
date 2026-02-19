import { useState, useEffect } from 'react';
import { settingsService, SystemSetting, EmailTemplate } from '@/services/settings.service';
import { toast } from 'sonner';
import {
  Settings, Mail, Plus, Pencil, Trash2, X, Check, Save,
  Loader2, RefreshCw, Eye, Send, Code, ToggleLeft, ToggleRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

type Tab = 'settings' | 'emails';

export function SystemSettings() {
  const [tab, setTab] = useState<Tab>('settings');
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Settings edit state
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  // Template modal state
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [templateForm, setTemplateForm] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [settingsData, templatesData] = await Promise.all([
        settingsService.getSettings(),
        settingsService.getEmailTemplates(),
      ]);
      setSettings(settingsData);
      setTemplates(templatesData);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Settings handlers
  const startEdit = (setting: SystemSetting) => {
    setEditingKey(setting.key);
    setEditValue(setting.value);
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setEditValue('');
  };

  const saveSetting = async (key: string) => {
    try {
      await settingsService.updateSetting(key, editValue);
      toast.success(`Setting "${key}" updated`);
      setEditingKey(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to update setting');
    }
  };

  // Template handlers
  const openCreateTemplate = () => {
    setEditingTemplate(null);
    setTemplateForm({ code: '', name: '', subject: '', body: '', category: '', variables: [], isActive: true });
    setShowTemplateModal(true);
  };

  const openEditTemplate = (tpl: EmailTemplate) => {
    setEditingTemplate(tpl);
    setTemplateForm({ ...tpl, variables: Array.isArray(tpl.variables) ? tpl.variables.join(', ') : '' });
    setShowTemplateModal(true);
  };

  const saveTemplate = async () => {
    if (!templateForm.code || !templateForm.name || !templateForm.subject || !templateForm.body) {
      toast.error('Code, name, subject, and body are required');
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        ...templateForm,
        variables: typeof templateForm.variables === 'string'
          ? templateForm.variables.split(',').map((v: string) => v.trim()).filter(Boolean)
          : templateForm.variables,
      };
      if (editingTemplate) {
        await settingsService.updateEmailTemplate(editingTemplate.id, payload);
        toast.success('Template updated');
      } else {
        await settingsService.createEmailTemplate(payload);
        toast.success('Template created');
      }
      setShowTemplateModal(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteTemplate = async (id: string) => {
    if (!confirm('Delete this email template?')) return;
    try {
      await settingsService.deleteEmailTemplate(id);
      toast.success('Template deleted');
      fetchData();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const sendTestEmail = async (id: string) => {
    try {
      await settingsService.sendTestEmail(id);
      toast.success('Test email sent');
    } catch (error) {
      toast.error('Failed to send test email');
    }
  };

  // Group settings by category based on key prefix
  const groupedSettings = settings.reduce<Record<string, SystemSetting[]>>((acc, s) => {
    let category = 'General';
    if (s.key.includes('LOGIN') || s.key.includes('LOCKOUT') || s.key.includes('PASSWORD') || s.key.includes('2FA')) category = 'Security';
    else if (s.key.includes('OTP') || s.key.includes('SESSION')) category = 'Authentication';
    else if (s.key.includes('MAINTENANCE') || s.key.includes('REGISTRATION')) category = 'System';
    else if (s.key.includes('LANGUAGE') || s.key.includes('PLATFORM') || s.key.includes('SUPPORT')) category = 'Platform';
    if (!acc[category]) acc[category] = [];
    acc[category].push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="mt-2 text-gray-600">Configure system settings and email templates</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} className="flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          {tab === 'emails' && (
            <Button onClick={openCreateTemplate} className="flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Add Template
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setTab('settings')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === 'settings' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
        >
          <Settings className="h-4 w-4" /> System Settings ({settings.length})
        </button>
        <button
          onClick={() => setTab('emails')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === 'emails' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
        >
          <Mail className="h-4 w-4" /> Email Templates ({templates.length})
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : tab === 'settings' ? (
        <div className="space-y-6">
          {Object.entries(groupedSettings).map(([category, items]) => (
            <div key={category} className="rounded-lg border bg-white shadow-sm">
              <div className="px-4 py-3 bg-gray-50 border-b rounded-t-lg">
                <h3 className="font-semibold text-gray-900">{category}</h3>
              </div>
              <div className="divide-y">
                {items.map(setting => (
                  <div key={setting.key} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <code className="text-sm font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700">{setting.key}</code>
                        <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{setting.dataType}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{setting.description}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {editingKey === setting.key ? (
                        <>
                          {setting.dataType === 'boolean' ? (
                            <button
                              onClick={() => setEditValue(editValue === 'true' ? 'false' : 'true')}
                              className={`flex items-center gap-1 px-3 py-1 rounded border text-sm ${editValue === 'true' ? 'bg-green-50 border-green-300 text-green-700' : 'bg-gray-50 border-gray-300 text-gray-600'}`}
                            >
                              {editValue === 'true' ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                              {editValue}
                            </button>
                          ) : (
                            <input
                              type={setting.dataType === 'number' ? 'number' : 'text'}
                              value={editValue}
                              onChange={e => setEditValue(e.target.value)}
                              className="rounded border border-blue-300 px-2 py-1 text-sm w-32 focus:outline-none focus:ring-1 focus:ring-blue-500"
                              autoFocus
                            />
                          )}
                          <button onClick={() => saveSetting(setting.key)} className="p-1 rounded text-green-600 hover:bg-green-50"><Check className="h-4 w-4" /></button>
                          <button onClick={cancelEdit} className="p-1 rounded text-gray-500 hover:bg-gray-100"><X className="h-4 w-4" /></button>
                        </>
                      ) : (
                        <>
                          <span className={`text-sm font-medium px-2 py-1 rounded ${
                            setting.dataType === 'boolean'
                              ? setting.value === 'true' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                              : 'bg-blue-50 text-blue-700'
                          }`}>
                            {setting.value}
                          </span>
                          <button onClick={() => startEdit(setting)} className="p-1 rounded text-gray-400 hover:text-blue-600 hover:bg-gray-100"><Pencil className="h-4 w-4" /></button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Email Templates */
        <div className="grid gap-4 md:grid-cols-2">
          {templates.map(tpl => (
            <div key={tpl.id} className="rounded-lg border bg-white shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{tpl.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600">{tpl.code}</code>
                    {tpl.category && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">{tpl.category}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded ${tpl.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {tpl.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-sm text-gray-600"><span className="font-medium">Subject:</span> {tpl.subject}</p>
              </div>

              {tpl.variables && tpl.variables.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">Variables:</p>
                  <div className="flex flex-wrap gap-1">
                    {tpl.variables.map((v, i) => (
                      <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-mono">{'{{' + v + '}}'}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 mt-4 pt-3 border-t">
                <button onClick={() => openEditTemplate(tpl)} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50">
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button onClick={() => sendTestEmail(tpl.id)} className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 px-2 py-1 rounded hover:bg-green-50">
                  <Send className="h-3 w-3" /> Test
                </button>
                <button onClick={() => deleteTemplate(tpl.id)} className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 ml-auto">
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
          {templates.length === 0 && (
            <div className="col-span-2 rounded-lg border bg-white p-12 text-center">
              <Mail className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">No email templates</h3>
              <p className="mt-2 text-gray-600">Create your first email template.</p>
            </div>
          )}
        </div>
      )}

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingTemplate ? 'Edit' : 'Create'} Email Template
              </h3>
              <button onClick={() => setShowTemplateModal(false)} className="p-1 rounded hover:bg-gray-100"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code *</label>
                  <input type="text" value={templateForm.code || ''} onChange={e => setTemplateForm(p => ({ ...p, code: e.target.value }))} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-sm" placeholder="WELCOME_EMAIL" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input type="text" value={templateForm.name || ''} onChange={e => setTemplateForm(p => ({ ...p, name: e.target.value }))} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Welcome Email" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select value={templateForm.category || ''} onChange={e => setTemplateForm(p => ({ ...p, category: e.target.value }))} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500">
                    <option value="">Select...</option>
                    <option value="onboarding">Onboarding</option>
                    <option value="authentication">Authentication</option>
                    <option value="provider">Provider</option>
                    <option value="notification">Notification</option>
                    <option value="system">System</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => setTemplateForm(p => ({ ...p, isActive: !p.isActive }))}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md border w-full justify-center ${templateForm.isActive ? 'bg-green-50 border-green-300 text-green-700' : 'bg-gray-50 border-gray-300 text-gray-600'}`}
                  >
                    {templateForm.isActive ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                    {templateForm.isActive ? 'Active' : 'Inactive'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                <input type="text" value={templateForm.subject || ''} onChange={e => setTemplateForm(p => ({ ...p, subject: e.target.value }))} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Welcome to {{platformName}}!" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Body (HTML) *</label>
                <textarea value={templateForm.body || ''} onChange={e => setTemplateForm(p => ({ ...p, body: e.target.value }))} rows={8} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-sm" placeholder="<h1>Hello {{firstName}}</h1>" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Variables (comma-separated)</label>
                <input type="text" value={templateForm.variables || ''} onChange={e => setTemplateForm(p => ({ ...p, variables: e.target.value }))} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="firstName, platformName, loginUrl" />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button onClick={() => setShowTemplateModal(false)} className="flex-1 rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50">Cancel</button>
              <button onClick={saveTemplate} disabled={isSaving} className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {editingTemplate ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
