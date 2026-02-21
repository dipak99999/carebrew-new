import apiClient from '@/lib/api-client';

export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  description: string;
  dataType: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailTemplate {
  id: string;
  code: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const settingsService = {
  // System Settings
  async getSettings(): Promise<SystemSetting[]> {
    const response = await apiClient.get('/settings/system');
    return response.data;
  },

  async getSetting(key: string): Promise<SystemSetting> {
    const response = await apiClient.get(`/settings/system/${key}`);
    return response.data;
  },

  async updateSetting(key: string, value: string, description?: string): Promise<SystemSetting> {
    const response = await apiClient.put(`/settings/system/${key}`, { value, description });
    return response.data;
  },

  async deleteSetting(key: string): Promise<void> {
    await apiClient.delete(`/settings/system/${key}`);
  },

  // Email Templates
  async getEmailTemplates(): Promise<EmailTemplate[]> {
    const response = await apiClient.get('/settings/email-templates');
    return response.data;
  },

  async getEmailTemplate(id: string): Promise<EmailTemplate> {
    const response = await apiClient.get(`/settings/email-templates/${id}`);
    return response.data;
  },

  async createEmailTemplate(data: Partial<EmailTemplate>): Promise<EmailTemplate> {
    const response = await apiClient.post('/settings/email-templates', data);
    return response.data;
  },

  async updateEmailTemplate(id: string, data: Partial<EmailTemplate>): Promise<EmailTemplate> {
    const response = await apiClient.put(`/settings/email-templates/${id}`, data);
    return response.data;
  },

  async deleteEmailTemplate(id: string): Promise<void> {
    await apiClient.delete(`/settings/email-templates/${id}`);
  },

  async sendTestEmail(id: string): Promise<any> {
    const response = await apiClient.post(`/settings/email-templates/${id}/send-test`);
    return response.data;
  },
};
