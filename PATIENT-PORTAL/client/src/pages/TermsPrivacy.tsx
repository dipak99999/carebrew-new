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
      'By accessing or using the CareBrew+ Patient Portal, you agree to be bound by these Terms of Service and all applicable laws and regulations.',
      'If you do not agree with any of these terms, you are prohibited from using or accessing this service.',
      'We reserve the right to modify these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.',
    ],
  },
  {
    id: 'eligibility',
    title: 'Eligibility & Account',
    icon: Shield,
    content: [
      'You must be at least 18 years of age to use this service. Users under 18 must have parental or guardian consent.',
      'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.',
      'You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate.',
      'We reserve the right to suspend or terminate your account if any information provided is found to be inaccurate, incomplete, or fraudulent.',
    ],
  },
  {
    id: 'services',
    title: 'Services Provided',
    icon: Database,
    content: [
      'CareBrew+ provides a platform for managing your health records, booking appointments with healthcare providers, and accessing medical services.',
      'The platform facilitates communication between patients and healthcare providers but does not replace professional medical advice, diagnosis, or treatment.',
      'In case of medical emergencies, please contact your local emergency services immediately rather than relying on this platform.',
      'We do not guarantee the availability of any specific healthcare provider or appointment slot.',
    ],
  },
  {
    id: 'user-conduct',
    title: 'User Conduct',
    icon: Scale,
    content: [
      'You agree not to use the service for any unlawful purpose or in any way that could damage, disable, or impair the service.',
      'You must not attempt to gain unauthorized access to any part of the service, other accounts, or computer systems.',
      'You agree not to upload or transmit any content that is harmful, threatening, abusive, defamatory, or otherwise objectionable.',
      'Misuse of the platform may result in immediate termination of your account and potential legal action.',
    ],
  },
  {
    id: 'payments',
    title: 'Payments & Refunds',
    icon: FileText,
    content: [
      'Certain services on the platform may require payment. All fees are quoted in the currency specified and are non-refundable unless otherwise stated.',
      'You agree to pay all charges incurred through your account at the prices in effect when the charges were incurred.',
      'Cancellations made within 24 hours of a scheduled appointment may be subject to a cancellation fee as determined by the healthcare provider.',
      'Refunds for cancelled appointments are processed within 5-7 business days to the original payment method.',
    ],
  },
  {
    id: 'liability',
    title: 'Limitation of Liability',
    icon: Shield,
    content: [
      'CareBrew+ shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service.',
      'We do not warrant that the service will be uninterrupted, timely, secure, or error-free.',
      'The total liability of CareBrew+ for any claim arising from the use of the service shall not exceed the amount paid by you for the service in the past 12 months.',
      'Some jurisdictions do not allow limitations on implied warranties or liability, so these limitations may not apply to you.',
    ],
  },
]

const privacyPolicy: PolicySection[] = [
  {
    id: 'collection',
    title: 'Information We Collect',
    icon: Database,
    content: [
      'Personal Information: Name, email address, phone number, date of birth, gender, and nationality.',
      'Health Information: Medical history, prescriptions, lab results, diagnoses, allergies, and other health-related data you provide or that is shared by your healthcare providers.',
      'Usage Data: Information about how you use our service, including pages visited, features used, and time spent on the platform.',
      'Device Information: IP address, browser type, operating system, and device identifiers.',
    ],
  },
  {
    id: 'usage',
    title: 'How We Use Your Information',
    icon: Eye,
    content: [
      'To provide and maintain our services, including appointment scheduling, health record management, and communication with healthcare providers.',
      'To improve and personalize your experience on the platform based on your preferences and usage patterns.',
      'To communicate with you about appointments, health reminders, and important service updates.',
      'To comply with legal obligations and protect our rights, privacy, safety, or property.',
    ],
  },
  {
    id: 'sharing',
    title: 'Information Sharing',
    icon: Share2,
    content: [
      'With Healthcare Providers: We share your health information with doctors, hospitals, and other healthcare providers you choose to connect with through our platform.',
      'With Your Consent: We may share your information with third parties when you explicitly authorize us to do so.',
      'For Legal Compliance: We may disclose your information if required by law, court order, or government regulation.',
      'We do NOT sell your personal or health information to advertisers or data brokers.',
    ],
  },
  {
    id: 'security',
    title: 'Data Security',
    icon: Lock,
    content: [
      'We use industry-standard encryption (AES-256) to protect your data both in transit and at rest.',
      'Our servers are hosted in secure, HIPAA-compliant data centers with 24/7 monitoring and access controls.',
      'We conduct regular security audits and penetration testing to identify and address potential vulnerabilities.',
      'Despite our security measures, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.',
    ],
  },
  {
    id: 'rights',
    title: 'Your Rights',
    icon: Shield,
    content: [
      'Access: You have the right to request access to the personal information we hold about you.',
      'Correction: You can request correction of inaccurate or incomplete personal information.',
      'Deletion: You can request deletion of your personal data, subject to legal retention requirements.',
      'Portability: You can request a copy of your data in a machine-readable format.',
      'Opt-out: You can opt out of marketing communications at any time through your account settings.',
    ],
  },
  {
    id: 'retention',
    title: 'Data Retention',
    icon: Trash2,
    content: [
      'We retain your personal information for as long as your account is active or as needed to provide you services.',
      'Health records may be retained for longer periods as required by medical regulations and legal obligations.',
      'When you delete your account, we will delete or anonymize your personal data within 30 days, except where retention is required by law.',
      'Backup copies may exist for a limited period after deletion for disaster recovery purposes.',
    ],
  },
  {
    id: 'notifications',
    title: 'Communications',
    icon: Bell,
    content: [
      'We may send you service-related emails and notifications about your appointments, health reminders, and account activity.',
      'You can control your notification preferences in your account settings.',
      'Even if you opt out of marketing emails, we may still send important service-related communications.',
      'SMS notifications for appointment reminders require your explicit consent and can be disabled at any time.',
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
          <p className="text-muted-foreground">Legal documents and policies</p>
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
                ? 'By using CareBrew+, you agree to our terms of service which outline your rights and responsibilities as a user. These terms cover account usage, payments, service limitations, and user conduct requirements.'
                : 'Your privacy is important to us. We collect only necessary information to provide our services, protect it with industry-standard security measures, and never sell your data to third parties. You have full control over your information.'}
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
            <p className="font-medium">Email</p>
            <p className="text-sm text-primary mt-1">legal@carebrew.com</p>
          </div>
          <div className="p-4 rounded-xl border border-border/50">
            <p className="font-medium">Data Protection Officer</p>
            <p className="text-sm text-primary mt-1">dpo@carebrew.com</p>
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
            <span className="text-sm font-medium">Cookie Policy</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">HIPAA Compliance</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Data Processing Agreement</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <Link
            to="/help"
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
        CareBrew+ Patient Portal v1.0.0
      </p>
    </div>
  )
}
