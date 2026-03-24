import { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  Download,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Activity,
  Bell,
  Shield,
  Lock,
  User,
  Database,
  Globe,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Monitor,
  AlertOctagon,
  FileCheck,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';

type TabType = 'audit-logs' | 'security-alerts' | 'compliance-reports' | 'data-export';

// Sample data generators
const generateAuditLogs = () => [
  { id: '1', timestamp: '2024-03-20 14:32:15', user: 'admin@carebrew.com', action: 'USER_LOGIN', resource: 'Authentication', ip: '192.168.1.100', location: 'New York, US', status: 'success', details: 'Successful login via 2FA' },
  { id: '2', timestamp: '2024-03-20 14:30:45', user: 'dr.smith@hospital.com', action: 'PATIENT_VIEW', resource: 'Patient Records', ip: '10.0.0.55', location: 'Los Angeles, US', status: 'success', details: 'Viewed patient #12345 medical history' },
  { id: '3', timestamp: '2024-03-20 14:28:30', user: 'nurse.jane@hospital.com', action: 'RECORD_UPDATE', resource: 'Treatment Records', ip: '10.0.0.56', location: 'Los Angeles, US', status: 'success', details: 'Updated treatment plan for patient #12345' },
  { id: '4', timestamp: '2024-03-20 14:25:12', user: 'unknown', action: 'LOGIN_ATTEMPT', resource: 'Authentication', ip: '185.220.101.45', location: 'Unknown', status: 'failed', details: 'Failed login attempt - invalid credentials' },
  { id: '5', timestamp: '2024-03-20 14:20:00', user: 'admin@carebrew.com', action: 'SETTINGS_CHANGE', resource: 'System Settings', ip: '192.168.1.100', location: 'New York, US', status: 'success', details: 'Modified security settings' },
  { id: '6', timestamp: '2024-03-20 14:15:33', user: 'billing@hospital.com', action: 'EXPORT_DATA', resource: 'Billing Reports', ip: '10.0.0.60', location: 'Chicago, US', status: 'success', details: 'Exported monthly billing report' },
  { id: '7', timestamp: '2024-03-20 14:10:22', user: 'dr.johnson@hospital.com', action: 'PRESCRIPTION_CREATE', resource: 'Prescriptions', ip: '10.0.0.57', location: 'Boston, US', status: 'success', details: 'Created new prescription for patient #67890' },
  { id: '8', timestamp: '2024-03-20 14:05:18', user: 'system', action: 'BACKUP_COMPLETE', resource: 'Database', ip: 'localhost', location: 'Server', status: 'success', details: 'Daily backup completed successfully' },
  { id: '9', timestamp: '2024-03-20 14:00:00', user: 'unknown', action: 'API_ACCESS', resource: 'External API', ip: '203.45.67.89', location: 'Unknown', status: 'blocked', details: 'Unauthorized API access attempt blocked' },
  { id: '10', timestamp: '2024-03-20 13:55:44', user: 'hr@carebrew.com', action: 'USER_CREATE', resource: 'User Management', ip: '192.168.1.105', location: 'New York, US', status: 'success', details: 'Created new user account' },
];

const generateSecurityAlerts = () => [
  { id: '1', timestamp: '2024-03-20 14:25:12', severity: 'critical', type: 'Brute Force Attack', source: '185.220.101.45', target: 'Authentication System', status: 'active', description: 'Multiple failed login attempts detected from suspicious IP', attempts: 47 },
  { id: '2', timestamp: '2024-03-20 13:45:00', severity: 'high', type: 'Unusual Data Access', source: 'dr.suspicious@hospital.com', target: 'Patient Database', status: 'investigating', description: 'Abnormal volume of patient record access detected', attempts: 1 },
  { id: '3', timestamp: '2024-03-20 12:30:22', severity: 'medium', type: 'SSL Certificate Expiry', source: 'System', target: 'api.carebrew.com', status: 'resolved', description: 'SSL certificate expires in 14 days', attempts: 0 },
  { id: '4', timestamp: '2024-03-20 11:15:00', severity: 'high', type: 'SQL Injection Attempt', source: '103.45.67.89', target: 'Search API', status: 'blocked', description: 'Malicious SQL injection attempt detected and blocked', attempts: 3 },
  { id: '5', timestamp: '2024-03-20 10:00:00', severity: 'low', type: 'Password Policy Violation', source: 'user@hospital.com', target: 'User Account', status: 'resolved', description: 'Weak password detected during login', attempts: 1 },
  { id: '6', timestamp: '2024-03-19 23:45:00', severity: 'critical', type: 'Data Exfiltration Attempt', source: '45.67.89.123', target: 'File Storage', status: 'blocked', description: 'Large data transfer to external IP blocked', attempts: 1 },
  { id: '7', timestamp: '2024-03-19 18:30:00', severity: 'medium', type: 'Session Hijacking', source: 'Unknown', target: 'User Sessions', status: 'resolved', description: 'Suspicious session activity detected', attempts: 2 },
  { id: '8', timestamp: '2024-03-19 15:20:00', severity: 'high', type: 'Privilege Escalation', source: 'user123@hospital.com', target: 'Admin Portal', status: 'investigating', description: 'Unauthorized attempt to access admin functions', attempts: 5 },
];

const generateComplianceReports = () => [
  { id: '1', name: 'HIPAA Compliance Audit Q1 2024', type: 'HIPAA', generatedDate: '2024-03-15', status: 'compliant', score: 98, findings: 2, criticalIssues: 0 },
  { id: '2', name: 'GDPR Data Processing Assessment', type: 'GDPR', generatedDate: '2024-03-10', status: 'compliant', score: 95, findings: 5, criticalIssues: 0 },
  { id: '3', name: 'SOC 2 Type II Audit', type: 'SOC2', generatedDate: '2024-02-28', status: 'compliant', score: 97, findings: 3, criticalIssues: 0 },
  { id: '4', name: 'PCI DSS Assessment', type: 'PCI-DSS', generatedDate: '2024-02-15', status: 'attention', score: 89, findings: 8, criticalIssues: 2 },
  { id: '5', name: 'Data Encryption Audit', type: 'Security', generatedDate: '2024-02-01', status: 'compliant', score: 100, findings: 0, criticalIssues: 0 },
  { id: '6', name: 'Access Control Review', type: 'Security', generatedDate: '2024-01-20', status: 'compliant', score: 94, findings: 4, criticalIssues: 0 },
  { id: '7', name: 'Privacy Impact Assessment', type: 'GDPR', generatedDate: '2024-01-10', status: 'compliant', score: 96, findings: 3, criticalIssues: 0 },
  { id: '8', name: 'Vulnerability Assessment', type: 'Security', generatedDate: '2024-01-05', status: 'attention', score: 85, findings: 12, criticalIssues: 3 },
];

const generateDataExportRequests = () => [
  { id: '1', requestDate: '2024-03-20', requester: 'john.doe@email.com', type: 'GDPR Data Export', dataScope: 'Personal Data', status: 'pending', dueDate: '2024-04-20', priority: 'normal' },
  { id: '2', requestDate: '2024-03-18', requester: 'jane.smith@email.com', type: 'Right to Access', dataScope: 'Medical Records', status: 'processing', dueDate: '2024-04-18', priority: 'high' },
  { id: '3', requestDate: '2024-03-15', requester: 'legal@company.com', type: 'Legal Discovery', dataScope: 'All User Data', status: 'completed', dueDate: '2024-04-15', priority: 'urgent' },
  { id: '4', requestDate: '2024-03-12', requester: 'mike.wilson@email.com', type: 'Right to Erasure', dataScope: 'Account Data', status: 'completed', dueDate: '2024-04-12', priority: 'normal' },
  { id: '5', requestDate: '2024-03-10', requester: 'sarah.jones@email.com', type: 'GDPR Data Export', dataScope: 'Personal Data', status: 'pending', dueDate: '2024-04-10', priority: 'normal' },
  { id: '6', requestDate: '2024-03-08', requester: 'audit@regulator.gov', type: 'Regulatory Audit', dataScope: 'Compliance Records', status: 'processing', dueDate: '2024-03-22', priority: 'urgent' },
  { id: '7', requestDate: '2024-03-05', requester: 'patient123@email.com', type: 'Right to Access', dataScope: 'Medical Records', status: 'completed', dueDate: '2024-04-05', priority: 'high' },
  { id: '8', requestDate: '2024-03-01', requester: 'research@hospital.com', type: 'Research Export', dataScope: 'Anonymized Data', status: 'rejected', dueDate: '2024-04-01', priority: 'low' },
];

export function ComplianceSecurity() {
  const [activeTab, setActiveTab] = useState<TabType>('audit-logs');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const itemsPerPage = 10;

  const [auditLogs] = useState(generateAuditLogs());
  const [securityAlerts, setSecurityAlerts] = useState(generateSecurityAlerts());
  const [complianceReports] = useState(generateComplianceReports());
  const [dataExportRequests, setDataExportRequests] = useState(generateDataExportRequests());

  const tabs = [
    { id: 'audit-logs' as TabType, label: 'Audit Logs', icon: Activity },
    { id: 'security-alerts' as TabType, label: 'Security Alerts', icon: Bell },
    { id: 'compliance-reports' as TabType, label: 'Compliance Reports', icon: FileCheck },
    { id: 'data-export' as TabType, label: 'Data Export Requests', icon: Download },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300';
      case 'high': return 'bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300';
      case 'medium': return 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300';
      case 'low': return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
      case 'compliant':
      case 'completed':
      case 'resolved': return 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300';
      case 'failed':
      case 'blocked':
      case 'rejected': return 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300';
      case 'active':
      case 'investigating':
      case 'processing': return 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300';
      case 'pending': return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300';
      case 'attention': return 'bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300';
      case 'high': return 'bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300';
      case 'normal': return 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300';
      case 'low': return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const handleResolveAlert = (id: string) => {
    setSecurityAlerts(prev => prev.map(alert =>
      alert.id === id ? { ...alert, status: 'resolved' } : alert
    ));
    toast.success('Alert marked as resolved');
  };

  const handleProcessRequest = (id: string, action: 'approve' | 'reject') => {
    setDataExportRequests(prev => prev.map(req =>
      req.id === id ? { ...req, status: action === 'approve' ? 'completed' : 'rejected' } : req
    ));
    toast.success(`Request ${action === 'approve' ? 'approved and completed' : 'rejected'}`);
  };

  // Render Audit Logs Tab
  const renderAuditLogsTab = () => {
    const filteredLogs = auditLogs.filter(log =>
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchQuery.toLowerCase())
    ).filter(log => selectedStatus === 'all' || log.status === selectedStatus);

    return (
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{auditLogs.filter(l => l.status === 'success').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Successful</p>
              </div>
            </div>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{auditLogs.filter(l => l.status === 'failed').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Failed</p>
              </div>
            </div>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{auditLogs.filter(l => l.status === 'blocked').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Blocked</p>
              </div>
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{auditLogs.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Logs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white"
          >
            <option value="all">All Status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="blocked">Blocked</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg hover:bg-gray-50 dark:hover:bg-emerald-900/30 text-gray-700 dark:text-gray-300">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>

        {/* Logs Table */}
        <div className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-emerald-900/30">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Timestamp</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Resource</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">IP / Location</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/20">
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        {log.timestamp}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{log.user}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-600 dark:text-gray-300">{log.action}</code>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{log.resource}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm">
                        <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                          <Monitor className="w-3 h-3" />
                          {log.ip}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <MapPin className="w-3 h-3" />
                          {log.location}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400" title="View Details">
                        <Eye className="w-4 h-4" />
                      </button>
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

  // Render Security Alerts Tab
  const renderSecurityAlertsTab = () => {
    const filteredAlerts = securityAlerts.filter(alert =>
      alert.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.description.toLowerCase().includes(searchQuery.toLowerCase())
    ).filter(alert => selectedSeverity === 'all' || alert.severity === selectedSeverity);

    const activeAlerts = securityAlerts.filter(a => a.status === 'active' || a.status === 'investigating');
    const criticalAlerts = securityAlerts.filter(a => a.severity === 'critical');

    return (
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                <AlertOctagon className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{criticalAlerts.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Critical</p>
              </div>
            </div>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeAlerts.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
              </div>
            </div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{securityAlerts.filter(a => a.status === 'resolved' || a.status === 'blocked').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Resolved</p>
              </div>
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{securityAlerts.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Alerts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white"
            />
          </div>
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 dark:border-emerald-900/50 bg-white dark:bg-[#122a1a] rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-900 dark:text-white"
          >
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Alerts List */}
        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <div key={alert.id} className={`bg-white dark:bg-[#122a1a] border rounded-xl p-5 ${
              alert.severity === 'critical' ? 'border-red-300 dark:border-red-900/50' : 'border-gray-200 dark:border-emerald-900/50'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(alert.status)}`}>
                      {alert.status}
                    </span>
                    <span className="text-xs text-gray-400">{alert.timestamp}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{alert.type}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{alert.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      Source: {alert.source}
                    </span>
                    <span className="flex items-center gap-1">
                      <Database className="w-3 h-3" />
                      Target: {alert.target}
                    </span>
                    {alert.attempts > 0 && (
                      <span className="flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" />
                        Attempts: {alert.attempts}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(alert.status === 'active' || alert.status === 'investigating') && (
                    <button
                      onClick={() => handleResolveAlert(alert.id)}
                      className="px-3 py-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                    >
                      Resolve
                    </button>
                  )}
                  <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400">
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render Compliance Reports Tab
  const renderComplianceReportsTab = () => {
    const compliantReports = complianceReports.filter(r => r.status === 'compliant');
    const attentionReports = complianceReports.filter(r => r.status === 'attention');

    return (
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{compliantReports.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Compliant</p>
              </div>
            </div>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{attentionReports.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Needs Attention</p>
              </div>
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <FileCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{complianceReports.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Reports</p>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round(complianceReports.reduce((acc, r) => acc + r.score, 0) / complianceReports.length)}%
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Avg Score</p>
              </div>
            </div>
          </div>
        </div>

        {/* Generate Report Button */}
        <div className="flex justify-end mb-6">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-lg font-medium transition-all shadow-lg shadow-emerald-500/20">
            <FileText className="w-4 h-4" />
            Generate New Report
          </button>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complianceReports.map((report) => (
            <div key={report.id} className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{report.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                      {report.type}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{report.generatedDate}</span>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(report.status)}`}>
                  {report.status}
                </span>
              </div>

              {/* Score Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Compliance Score</span>
                  <span className={`text-lg font-bold ${
                    report.score >= 95 ? 'text-emerald-600 dark:text-emerald-400' :
                    report.score >= 85 ? 'text-yellow-600 dark:text-yellow-400' :
                    'text-red-600 dark:text-red-400'
                  }`}>{report.score}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      report.score >= 95 ? 'bg-emerald-500' :
                      report.score >= 85 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${report.score}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <span className="text-gray-500 dark:text-gray-400">
                    Findings: <span className="font-medium text-gray-900 dark:text-white">{report.findings}</span>
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    Critical: <span className={`font-medium ${report.criticalIssues > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>{report.criticalIssues}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400" title="View Report">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400" title="Download">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render Data Export Requests Tab
  const renderDataExportTab = () => {
    const pendingRequests = dataExportRequests.filter(r => r.status === 'pending' || r.status === 'processing');
    const urgentRequests = dataExportRequests.filter(r => r.priority === 'urgent');

    return (
      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{pendingRequests.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
              </div>
            </div>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{urgentRequests.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Urgent</p>
              </div>
            </div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{dataExportRequests.filter(r => r.status === 'completed').length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Completed</p>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Download className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{dataExportRequests.length}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Requests</p>
              </div>
            </div>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white dark:bg-[#122a1a] border border-gray-200 dark:border-emerald-900/50 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-emerald-900/30">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Request Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Requester</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Data Scope</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Due Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-emerald-900/30">
                {dataExportRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-emerald-900/20">
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {request.requestDate}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{request.requester}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{request.type}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{request.dataScope}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{request.dueDate}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(request.priority)}`}>
                        {request.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {(request.status === 'pending' || request.status === 'processing') && (
                          <>
                            <button
                              onClick={() => handleProcessRequest(request.id, 'approve')}
                              className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                              title="Approve"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleProcessRequest(request.id, 'reject')}
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400"
                              title="Reject"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {request.status === 'completed' && (
                          <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400" title="Download">
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                        <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400" title="View Details">
                          <Eye className="w-4 h-4" />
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
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            Compliance & Security
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 ml-13">
            Monitor security, audit logs, and compliance status
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-[#0f2518] rounded-xl border border-gray-200 dark:border-emerald-900/50 shadow-sm">
        {/* Tab Header */}
        <div className="flex items-center gap-2 p-2 border-b border-gray-200 dark:border-emerald-900/50 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSearchQuery(''); setSelectedSeverity('all'); setSelectedStatus('all'); }}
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
        {activeTab === 'audit-logs' && renderAuditLogsTab()}
        {activeTab === 'security-alerts' && renderSecurityAlertsTab()}
        {activeTab === 'compliance-reports' && renderComplianceReportsTab()}
        {activeTab === 'data-export' && renderDataExportTab()}
      </div>
    </div>
  );
}
