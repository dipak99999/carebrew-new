import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft,
  FileText,
  Shield,
  Lock,
  Eye,
  Database,
  Share2,
  Bell,
  Trash2,
  Scale,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Building2,
  Users,
} from 'lucide-react'

interface PolicySection {
  id: string
  title: string
  icon: React.ElementType
  content: string[]
  lastUpdated?: string
}

const termsOfService: PolicySection[] = [
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    icon: FileText,
    content: [
      'By accessing or using the CareBrew+ Hospital Admin Portal, you agree to be bound by these Terms of Service and all applicable laws and regulations.',
      'These terms govern the relationship between your healthcare facility and CareBrew+ platform services.',
      'We reserve the right to modify these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.',
    ],
  },
  {
    id: 'eligibility',
    title: 'Eligibility & Registration',
    icon: Building2,
    content: [
      'The Hospital Admin Portal is exclusively for licensed healthcare facilities that have been verified and approved by CareBrew+.',
      'You must provide valid registration documents, accreditation certificates, and comply with all applicable healthcare regulations.',
      'The administrator account holder is responsible for all activities conducted through the hospital portal.',
      'False or misleading information about your facility may result in immediate termination of services.',
    ],
  },
  {
    id: 'services',
    title: 'Platform Services',
    icon: Database,
    content: [
      'CareBrew+ provides a platform for patient inquiry management, treatment proposals, medical record handling, and billing services.',
      'The platform facilitates connections between patients and healthcare providers but does not provide medical advice or services directly.',
      'You are responsible for the accuracy of all medical information, treatment proposals, and pricing shared through the platform.',
      'We do not guarantee any specific volume of patient inquiries or bookings through the platform.',
    ],
  },
  {
    id: 'user-conduct',
    title: 'Hospital Responsibilities',
    icon: Scale,
    content: [
      'You agree to provide accurate, truthful information about your facility, services, credentials, and pricing.',
      'You must respond to patient inquiries in a timely and professional manner, maintaining high standards of care.',
      'All staff members with portal access must be properly trained and authorized to handle patient data.',
      'You are responsible for maintaining appropriate medical malpractice insurance and licenses.',
    ],
  },
  {
    id: 'payments',
    title: 'Commission & Payments',
    icon: FileText,
    content: [
      'CareBrew+ charges a commission on treatments booked through the platform as specified in your service agreement.',
      'Commission payments are due within 30 days of treatment completion or as specified in your contract.',
      'Failure to pay commissions may result in suspension of your portal access and listing removal.',
      'Refund disputes with patients should be handled according to the patient refund policy agreed upon during onboarding.',
    ],
  },
  {
    id: 'liability',
    title: 'Limitation of Liability',
    icon: Shield,
    content: [
      'CareBrew+ is not liable for any medical outcomes, malpractice claims, or patient disputes arising from treatments provided.',
      'You agree to indemnify CareBrew+ against any claims arising from your hospital\'s services or staff conduct.',
      'We do not warrant that the platform will be uninterrupted or error-free, though we strive for 99.9% uptime.',
      'The total liability of CareBrew+ shall not exceed the commission fees paid by you in the past 12 months.',
    ],
  },
]

const privacyPolicy: PolicySection[] = [
  {
    id: 'collection',
    title: 'Information We Collect',
    icon: Database,
    content: [
      'Hospital Information: Facility name, address, registration details, accreditation, and contact information.',
      'Staff Data: Names, roles, email addresses, and access permissions for authorized portal users.',
      'Patient Data: Medical records, treatment details, and communications handled through the platform.',
      'Usage Analytics: Portal usage patterns, feature utilization, and performance metrics.',
    ],
  },
  {
    id: 'usage',
    title: 'How We Use Your Information',
    icon: Eye,
    content: [
      'To operate the platform services including patient matching, inquiry management, and billing.',
      'To verify and display your hospital profile to patients searching for healthcare providers.',
      'To communicate important updates, system changes, and compliance requirements.',
      'To improve our services based on aggregated, anonymized usage data.',
    ],
  },
  {
    id: 'patient-data',
    title: 'Patient Data Handling',
    icon: Users,
    content: [
      'Patient data shared with your hospital is strictly for providing medical services requested by the patient.',
      'You must not use patient data for marketing, sell it to third parties, or access it for unauthorized purposes.',
      'All patient data must be handled in compliance with HIPAA, GDPR, and applicable local regulations.',
      'You must immediately report any data breaches or unauthorized access to patient information.',
    ],
  },
  {
    id: 'sharing',
    title: 'Information Sharing',
    icon: Share2,
    content: [
      'With Patients: Your hospital profile, services, pricing, and doctor information are displayed to patients.',
      'With Regulators: We may share compliance information with healthcare regulatory bodies as required.',
      'For Legal Compliance: We may disclose information if required by law, court order, or government regulation.',
      'We do NOT sell your facility\'s business data or patient information to third parties.',
    ],
  },
  {
    id: 'security',
    title: 'Data Security',
    icon: Lock,
    content: [
      'All data is encrypted using AES-256 encryption both in transit and at rest.',
      'Our infrastructure is hosted in HIPAA-compliant, SOC 2 certified data centers.',
      'We implement role-based access control, audit logging, and regular security assessments.',
      'Staff accounts require strong passwords and we recommend enabling two-factor authentication.',
    ],
  },
  {
    id: 'retention',
    title: 'Data Retention',
    icon: Trash2,
    content: [
      'Hospital profile and business data is retained as long as your account is active.',
      'Patient medical records are retained according to applicable healthcare regulations (typically 7-10 years).',
      'Upon account termination, we retain necessary records for legal compliance and then securely delete.',
      'You can request data export before account closure in standard formats (JSON, CSV).',
    ],
  },
  {
    id: 'notifications',
    title: 'Communications',
    icon: Bell,
    content: [
      'We send critical notifications about patient inquiries, system updates, and compliance deadlines.',
      'Administrators can configure notification preferences in Settings > Notifications.',
      'Critical security and compliance notifications cannot be disabled.',
      'Marketing communications require explicit opt-in and can be disabled at any time.',
    ],
  },
]

export default function TermsPrivacy() {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms')
  const [expandedSection, setExpandedSection] = useState<string | null>('acceptance')

  const currentSections = activeTab === 'terms' ? termsOfService : privacyPolicy

  const toggleSection = (sectionId: string) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/settings">
          <Button variant="ghost" size="icon" className="h-10 w-10">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Terms & Privacy Policy</h1>
          <p className="text-muted-foreground">Legal documents and policies for hospitals</p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="card-dashboard p-2 rounded-xl">
        <div className="flex gap-2">
          <button
            onClick={() => {
              setActiveTab('terms')
              setExpandedSection('acceptance')
            }}
            className={cn(
              'flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all',
              activeTab === 'terms'
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-muted text-muted-foreground'
            )}
          >
            <div className="flex items-center justify-center gap-2">
              <FileText className="h-4 w-4" />
              Terms of Service
            </div>
          </button>
          <button
            onClick={() => {
              setActiveTab('privacy')
              setExpandedSection('collection')
            }}
            className={cn(
              'flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all',
              activeTab === 'privacy'
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-muted text-muted-foreground'
            )}
          >
            <div className="flex items-center justify-center gap-2">
              <Shield className="h-4 w-4" />
              Privacy Policy
            </div>
          </button>
        </div>
      </div>

      {/* Last Updated */}
      <div className="flex items-center justify-between px-2">
        <p className="text-sm text-muted-foreground">
          Last updated: January 15, 2026
        </p>
        <Button variant="outline" size="sm" className="gap-2">
          <ExternalLink className="h-4 w-4" />
          Download PDF
        </Button>
      </div>

      {/* Summary Card */}
      <div className="card-dashboard p-6 rounded-xl bg-primary/5 border-primary/20">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-primary/10">
            {activeTab === 'terms' ? (
              <Scale className="h-6 w-6 text-primary" />
            ) : (
              <Shield className="h-6 w-6 text-primary" />
            )}
          </div>
          <div>
            <h2 className="font-semibold text-lg mb-2">
              {activeTab === 'terms' ? 'Terms of Service Summary' : 'Privacy Policy Summary'}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {activeTab === 'terms'
                ? 'By using CareBrew+ Hospital Admin Portal, you agree to provide accurate facility information, respond professionally to patient inquiries, handle patient data responsibly, and pay applicable commissions. You are responsible for medical outcomes and compliance with healthcare regulations.'
                : 'We collect hospital and staff information to operate our services. Patient data shared through the platform must be handled in compliance with HIPAA and privacy regulations. We protect all data with enterprise-grade security and never sell your information.'}
            </p>
          </div>
        </div>
      </div>

      {/* Policy Sections */}
      <div className="space-y-3">
        {currentSections.map((section) => {
          const Icon = section.icon
          const isExpanded = expandedSection === section.id

          return (
            <div key={section.id} className="card-dashboard rounded-xl overflow-hidden">
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
              >
                <div className={cn(
                  "p-2.5 rounded-lg",
                  isExpanded ? "bg-primary/10" : "bg-muted"
                )}>
                  <Icon className={cn(
                    "h-5 w-5",
                    isExpanded ? "text-primary" : "text-muted-foreground"
                  )} />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">{section.title}</p>
                </div>
                <ChevronDown className={cn(
                  "h-5 w-5 text-muted-foreground transition-transform",
                  isExpanded && "rotate-180"
                )} />
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-border/50">
                  <ul className="mt-4 space-y-3">
                    {section.content.map((item, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <ChevronRight className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {item}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Contact Section */}
      <div className="card-dashboard p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-4">Questions About Our Policies?</h2>
        <p className="text-sm text-muted-foreground mb-4">
          If you have any questions about our Terms of Service or Privacy Policy, please don't hesitate to contact us.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-border/50">
            <p className="font-medium">Legal Department</p>
            <p className="text-sm text-primary mt-1">legal@carebrew.com</p>
          </div>
          <div className="p-4 rounded-xl border border-border/50">
            <p className="font-medium">Hospital Relations</p>
            <p className="text-sm text-primary mt-1">hospitals@carebrew.com</p>
          </div>
        </div>
      </div>

      {/* Related Links */}
      <div className="card-dashboard p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-4">Related Documents</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Data Processing Agreement</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">HIPAA Compliance Guide</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Service Level Agreement</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <Link
            to="/settings/help"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Help Center</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
          </Link>
        </div>
      </div>

      {/* Version */}
      <p className="text-center text-sm text-muted-foreground pb-4">
        CareBrew+ Hospital Admin Portal v1.0.0
      </p>
    </div>
  )
}
