import {
  Users,
  UserCheck,
  DollarSign,
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  Activity,
  FileText,
  UserPlus,
  Loader2,
  Stethoscope,
  ClipboardList,
  FolderOpen,
  Receipt,
  ArrowUpRight,
  UserCircle,
  CalendarCheck,
  Briefcase,
  ShieldCheck,
  BarChart3,
  Upload,
  Database,
  Eye,
  CreditCard,
  FileBarChart,
  LayoutDashboard,
  CheckCircle,
  Building2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn, formatCurrency } from '@/lib/utils'
import { useDashboardStats } from '@/hooks/useAnalytics'
import { Link } from 'react-router-dom'

// Dashboard Feature Sections based on Excel documentation
const dashboardSections = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: LayoutDashboard,
    color: 'from-indigo-500/20 to-indigo-600/20',
    iconColor: 'text-indigo-500',
    features: [
      { icon: Users, label: 'Overview', description: 'Total patients, active cases, revenue, pending tasks', path: '/hospital', priority: 'P0' },
      { icon: BarChart3, label: 'KPI Cards', description: 'Conversion rate, avg treatment value, patient satisfaction', path: '/hospital', priority: 'P0' },
      { icon: AlertTriangle, label: 'Alerts', description: 'Credential expiry, compliance issues, pending approvals', path: '/hospital', priority: 'P0' },
    ]
  },
  {
    id: 'patient-management',
    title: 'Patient Management',
    icon: Users,
    color: 'from-blue-500/20 to-blue-600/20',
    iconColor: 'text-blue-500',
    features: [
      { icon: Users, label: 'All Patients', description: 'List of all patients (filterable)', path: '/hospital/patients', priority: 'P0' },
      { icon: UserPlus, label: 'New Inquiries', description: 'Incoming treatment requests', path: '/hospital/patients/inquiries', priority: 'P0' },
      { icon: Activity, label: 'Active Admissions', description: 'Currently admitted patients', path: '/hospital/patients/admissions', priority: 'P0' },
      { icon: CalendarCheck, label: 'Patient Journey', description: 'Track patient from inquiry → discharge → follow-up', path: '/hospital/patients', priority: 'P0' },
      { icon: UserCircle, label: 'Assign Doctor', description: 'Allocate specialist to patient', path: '/hospital/patients', priority: 'P0' },
    ]
  },
  {
    id: 'doctor-management',
    title: 'Doctor Management',
    icon: Stethoscope,
    color: 'from-emerald-500/20 to-emerald-600/20',
    iconColor: 'text-emerald-500',
    features: [
      { icon: Users, label: 'Doctor Directory', description: 'All affiliated doctors', path: '/hospital/doctors', priority: 'P0' },
      { icon: UserPlus, label: 'Add Doctor', description: 'Onboard new doctor', path: '/hospital/doctors/add', priority: 'P0' },
      { icon: ShieldCheck, label: 'Credential Verification', description: 'Submit/track credential verification', path: '/hospital/compliance', priority: 'P0' },
      { icon: BarChart3, label: 'Performance Metrics', description: 'Doctor-wise patient volume, ratings', path: '/hospital/doctors', priority: 'P1' },
    ]
  },
  {
    id: 'treatment-management',
    title: 'Treatment Management',
    icon: ClipboardList,
    color: 'from-purple-500/20 to-purple-600/20',
    iconColor: 'text-purple-500',
    features: [
      { icon: FileText, label: 'Treatment Proposals', description: 'All outgoing proposals', path: '/hospital/treatments', priority: 'P0' },
      { icon: Activity, label: 'Approval Pipeline', description: 'Track proposal status', path: '/hospital/treatments/pipeline', priority: 'P0' },
      { icon: ClipboardList, label: 'Treatment Templates', description: 'Hospital-wide templates', path: '/hospital/treatments', priority: 'P1' },
      { icon: DollarSign, label: 'Cost Configuration', description: 'Configure procedure pricing', path: '/hospital/treatments/costs', priority: 'P0' },
    ]
  },
  {
    id: 'medical-records',
    title: 'Medical Records',
    icon: FolderOpen,
    color: 'from-orange-500/20 to-orange-600/20',
    iconColor: 'text-orange-500',
    features: [
      { icon: FileText, label: 'Record Requests', description: 'Patient record access requests', path: '/hospital/records', priority: 'P0' },
      { icon: Upload, label: 'Record Uploads', description: 'Upload records on behalf of patient', path: '/hospital/records/upload', priority: 'P0' },
      { icon: Database, label: 'FHIR Integration', description: 'Configure HIS integration', path: '/hospital/records/fhir', priority: 'P0' },
      { icon: Eye, label: 'Audit Trail', description: 'Who accessed what records when', path: '/hospital/records/audit', priority: 'P0' },
    ]
  },
  {
    id: 'billing-finance',
    title: 'Billing & Finance',
    icon: Receipt,
    color: 'from-teal-500/20 to-teal-600/20',
    iconColor: 'text-teal-500',
    features: [
      { icon: Receipt, label: 'Invoices', description: 'Generate and manage invoices', path: '/hospital/billing', priority: 'P0' },
      { icon: CreditCard, label: 'Payment Tracking', description: 'Track patient payments', path: '/hospital/billing/payments', priority: 'P0' },
      { icon: ClipboardCheck, label: 'Insurance Claims', description: 'Submit and track claims', path: '/hospital/billing/insurance', priority: 'P0' },
      { icon: FileBarChart, label: 'Revenue Reports', description: 'Financial analytics', path: '/hospital/billing/reports', priority: 'P0' },
    ]
  },
  {
    id: 'compliance-credentials',
    title: 'Compliance & Credentials',
    icon: ShieldCheck,
    color: 'from-amber-500/20 to-amber-600/20',
    iconColor: 'text-amber-500',
    features: [
      { icon: ShieldCheck, label: 'Hospital Credentials', description: 'Upload accreditations (JCI, NABH)', path: '/hospital/compliance', priority: 'P0' },
      { icon: CheckCircle, label: 'Verification Status', description: 'Blockchain verification status', path: '/hospital/compliance/verification', priority: 'P0' },
      { icon: ClipboardList, label: 'Compliance Checklist', description: 'HIPAA, GDPR compliance tracker', path: '/hospital/compliance/checklist', priority: 'P0' },
      { icon: FileText, label: 'Audit Reports', description: 'Download compliance reports', path: '/hospital/compliance/audit', priority: 'P0' },
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: BarChart3,
    color: 'from-pink-500/20 to-pink-600/20',
    iconColor: 'text-pink-500',
    features: [
      { icon: Users, label: 'Patient Analytics', description: 'Demographics, source countries, procedures', path: '/hospital/analytics', priority: 'P0' },
      { icon: TrendingUp, label: 'Conversion Funnel', description: 'Inquiry → Proposal → Acceptance → Treatment', path: '/hospital/analytics/funnel', priority: 'P0' },
      { icon: DollarSign, label: 'Revenue Analytics', description: 'By procedure, by doctor, by country', path: '/hospital/analytics/revenue', priority: 'P0' },
      { icon: Activity, label: 'Satisfaction Scores', description: 'Patient feedback analysis', path: '/hospital/analytics/satisfaction', priority: 'P1' },
    ]
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: Activity,
    color: 'from-slate-500/20 to-slate-600/20',
    iconColor: 'text-slate-500',
    features: [
      { icon: Building2, label: 'Hospital Profile', description: 'Public profile, photos, description', path: '/hospital/settings', priority: 'P0' },
      { icon: Users, label: 'User Management', description: 'Add/manage admin users', path: '/hospital/settings', priority: 'P0' },
      { icon: ShieldCheck, label: 'Role Permissions', description: 'Configure access roles', path: '/hospital/settings', priority: 'P0' },
      { icon: Database, label: 'Integration Settings', description: 'API keys, FHIR endpoints', path: '/hospital/settings', priority: 'P0' },
      { icon: AlertTriangle, label: 'Notification Settings', description: 'Alert configurations', path: '/hospital/settings', priority: 'P0' },
    ]
  },
]

export default function Dashboard() {
  // Fetch dashboard data from API with error handling
  const { data: dashboardStats, isLoading: isLoadingStats } = useDashboardStats()

  // Generate KPI data from real stats (with safe fallbacks for different API structures)
  const kpiData = dashboardStats ? [
    {
      title: 'Total Patients',
      value: (dashboardStats.totalPatients || 0).toString(),
      change: dashboardStats.patientGrowth !== undefined
        ? `${dashboardStats.patientGrowth >= 0 ? '+' : ''}${dashboardStats.patientGrowth}%`
        : '+0%',
      trend: (dashboardStats.patientGrowth || 0) >= 0 ? 'up' as const : 'down' as const,
      icon: Users,
      description: 'vs last month',
    },
    {
      title: 'Active Cases',
      value: (dashboardStats.activeAdmissions || dashboardStats.activePatients || 0).toString(),
      change: '+5.2%',
      trend: 'up' as const,
      icon: UserCheck,
      description: 'currently admitted',
    },
    {
      title: 'Monthly Revenue',
      value: formatCurrency(dashboardStats.revenue?.total || dashboardStats.monthlyRevenue || 0),
      change: dashboardStats.revenueGrowth !== undefined
        ? `${dashboardStats.revenueGrowth >= 0 ? '+' : ''}${dashboardStats.revenueGrowth}%`
        : '+0%',
      trend: (dashboardStats.revenueGrowth || 0) >= 0 ? 'up' as const : 'down' as const,
      icon: DollarSign,
      description: 'vs last month',
    },
    {
      title: 'Pending Proposals',
      value: (dashboardStats.pendingProposals || 0).toString(),
      change: '-8.1%',
      trend: 'down' as const,
      icon: ClipboardCheck,
      description: 'to be reviewed',
    },
  ] : []

  // Show loading state
  if (isLoadingStats) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
            Hospital Administration
          </h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's what's happening at your hospital.
          </p>
        </div>
        <Button asChild>
          <Link to="/hospital/analytics">
            View All Analytics
            <ArrowUpRight className="h-4 w-4 ml-2" />
          </Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <Card key={index} className="relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-all duration-300">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                  <p className="text-3xl font-bold">{kpi.value}</p>
                  <div className="flex items-center gap-1">
                    {kpi.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span
                      className={cn(
                        'text-sm font-medium',
                        kpi.trend === 'up' ? 'text-emerald-500' : 'text-red-500'
                      )}
                    >
                      {kpi.change}
                    </span>
                    <span className="text-xs text-muted-foreground">{kpi.description}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10">
                  <kpi.icon className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Feature Sections */}
      <div className="space-y-6">
        {dashboardSections.map((section) => (
          <Card key={section.id} className="border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2.5 rounded-xl bg-gradient-to-br",
                    section.color
                  )}>
                    <section.icon className={cn("h-5 w-5", section.iconColor)} />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{section.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {section.features.length} features available
                    </p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {section.features.map((feature, idx) => (
                  <Link
                    key={idx}
                    to={feature.path}
                    className="group relative p-4 rounded-lg border border-border/50 bg-background/50 hover:bg-background hover:border-primary/50 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="p-2 rounded-lg bg-muted/50 group-hover:bg-primary/10 transition-colors">
                          <feature.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <Badge
                          variant={feature.priority === 'P0' ? 'default' : 'secondary'}
                          className="h-5 text-xs"
                        >
                          {feature.priority}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">
                          {feature.label}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {feature.description}
                        </p>
                      </div>
                      <div className="mt-auto pt-2">
                        <div className="flex items-center text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                          Open
                          <ArrowUpRight className="h-3 w-3 ml-1" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats Footer */}
      <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/20">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Need Help?</h3>
                <p className="text-sm text-muted-foreground">
                  Visit our Help Center or contact support
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link to="/hospital/settings/help">Help Center</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/hospital/analytics">View Reports</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
