import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ArrowLeft,
  Search,
  ChevronDown,
  ChevronRight,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  Shield,
  CreditCard,
  Users,
  Building2,
  HelpCircle,
  ExternalLink,
  Settings,
  ClipboardList,
} from 'lucide-react'

interface FAQItem {
  question: string
  answer: string
}

interface FAQCategory {
  id: string
  title: string
  icon: React.ElementType
  description: string
  faqs: FAQItem[]
}

const faqCategories: FAQCategory[] = [
  {
    id: 'profile',
    title: 'Hospital Profile',
    icon: Building2,
    description: 'Manage your hospital information and settings',
    faqs: [
      {
        question: 'How do I update my hospital profile information?',
        answer: 'Go to Settings > Hospital Profile from the sidebar menu. You can edit your hospital details, contact information, infrastructure data, and services offered.',
      },
      {
        question: 'How do I update hospital credentials and accreditation?',
        answer: 'Navigate to Compliance > Hospital Credentials. You can upload and manage your hospital registration, accreditation certificates, and other compliance documents.',
      },
      {
        question: 'How do I change the hospital logo?',
        answer: 'Go to Settings > Hospital Profile and click on the current logo to upload a new one. Supported formats are PNG, JPG, and SVG.',
      },
      {
        question: 'How do I update hospital operating hours?',
        answer: 'Operating hours can be configured in Settings > Hospital Profile under the "Operations" section. You can set regular hours and mark emergency services availability.',
      },
    ],
  },
  {
    id: 'users',
    title: 'User Management',
    icon: Users,
    description: 'Manage staff accounts and access permissions',
    faqs: [
      {
        question: 'How do I add a new staff member?',
        answer: 'Go to Settings > User Management and click "Add User". Fill in the required details and assign appropriate roles. The new user will receive an email invitation to set up their account.',
      },
      {
        question: 'How do I manage user roles and permissions?',
        answer: 'Navigate to Settings > Roles & Permissions. You can create custom roles, modify existing ones, and assign specific permissions for different modules.',
      },
      {
        question: 'How do I deactivate a user account?',
        answer: 'Go to Settings > User Management, find the user, and click on their profile. Use the "Deactivate Account" option. Deactivated users cannot access the portal but their data is preserved.',
      },
      {
        question: 'Can I assign multiple roles to a user?',
        answer: 'Yes, users can have multiple roles. Go to User Management, select the user, and assign additional roles as needed. Permissions from all assigned roles will be combined.',
      },
    ],
  },
  {
    id: 'patients',
    title: 'Patient Management',
    icon: ClipboardList,
    description: 'Handle patient inquiries and admissions',
    faqs: [
      {
        question: 'How do I respond to a patient inquiry?',
        answer: 'Go to Patients > New Inquiries to see all pending inquiries. Click on an inquiry to view details and send a response with treatment options and cost estimates.',
      },
      {
        question: 'How do I create a treatment proposal?',
        answer: 'Navigate to Treatments > Create Proposal. Select the patient, choose the treatment package, assign doctors, and configure the cost breakdown before sending for approval.',
      },
      {
        question: 'How do I track a patient\'s treatment journey?',
        answer: 'Go to Patients and select the patient. Click on "View Journey" to see the complete timeline from inquiry to discharge, including all treatments, communications, and billing.',
      },
      {
        question: 'How do I manage patient medical records?',
        answer: 'Navigate to Medical Records to view, upload, and manage patient documents. All records are securely stored and access is logged for compliance.',
      },
    ],
  },
  {
    id: 'billing',
    title: 'Billing & Payments',
    icon: CreditCard,
    description: 'Manage invoices and track payments',
    faqs: [
      {
        question: 'How do I create an invoice?',
        answer: 'Go to Billing > Create Invoice. Select the patient, add line items for treatments, medications, and services, then generate and send the invoice.',
      },
      {
        question: 'How do I track pending payments?',
        answer: 'Navigate to Billing > Payment Tracking to see all outstanding invoices, payment statuses, and overdue amounts with aging analysis.',
      },
      {
        question: 'How do I process insurance claims?',
        answer: 'Go to Billing > Insurance Claims. You can submit new claims, track existing ones, and manage pre-authorizations directly through the portal.',
      },
      {
        question: 'How do I generate revenue reports?',
        answer: 'Navigate to Billing > Revenue Reports. You can generate custom reports by date range, department, or payment type, and export them as PDF or Excel.',
      },
    ],
  },
  {
    id: 'compliance',
    title: 'Compliance & Security',
    icon: Shield,
    description: 'Ensure regulatory compliance and data security',
    faqs: [
      {
        question: 'How do I maintain compliance documentation?',
        answer: 'Go to Compliance > Checklist to track all required certifications and documents. The system will alert you when renewals are due.',
      },
      {
        question: 'How do I access audit reports?',
        answer: 'Navigate to Compliance > Audit Reports. You can view system access logs, data modifications, and generate compliance audit trails.',
      },
      {
        question: 'How is patient data protected?',
        answer: 'All data is encrypted using AES-256 encryption. We maintain HIPAA compliance with role-based access control, audit logging, and secure data centers.',
      },
      {
        question: 'How do I report a security concern?',
        answer: 'Contact our security team immediately at security@carebrew.com or use the "Report Issue" feature in the portal. We respond to all security concerns within 24 hours.',
      },
    ],
  },
]

const contactOptions = [
  {
    icon: MessageCircle,
    title: 'Live Chat',
    description: 'Chat with our support team',
    action: 'Start Chat',
    available: 'Available 24/7',
  },
  {
    icon: Phone,
    title: 'Phone Support',
    description: 'Call us for immediate help',
    action: '+91 1800-123-4567',
    available: 'Mon-Sat, 9 AM - 8 PM',
  },
  {
    icon: Mail,
    title: 'Email Support',
    description: 'Send us a detailed message',
    action: 'hospital-support@carebrew.com',
    available: 'Response within 24 hours',
  },
]

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedCategory, setExpandedCategory] = useState<string | null>('profile')
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null)

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    faqs: category.faqs.filter(
      faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter(category => searchQuery === '' || category.faqs.length > 0)

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId)
  }

  const toggleFaq = (faqKey: string) => {
    setExpandedFaq(expandedFaq === faqKey ? null : faqKey)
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
          <h1 className="text-2xl font-bold">Help Center</h1>
          <p className="text-muted-foreground">Find answers and get support</p>
        </div>
      </div>

      {/* Search */}
      <div className="card-dashboard p-6 rounded-xl">
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search for help topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-4 h-12 text-base bg-muted/50 border-0 focus-visible:ring-2"
          />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {faqCategories.map((category) => {
          const Icon = category.icon
          return (
            <button
              key={category.id}
              onClick={() => {
                setExpandedCategory(category.id)
                setSearchQuery('')
              }}
              className="card-dashboard p-4 rounded-xl hover:bg-muted/50 transition-colors text-left"
            >
              <div className="p-2.5 rounded-lg bg-primary/10 w-fit mb-3">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <p className="font-medium text-sm">{category.title}</p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{category.description}</p>
            </button>
          )
        })}
      </div>

      {/* FAQ Categories */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" />
          Frequently Asked Questions
        </h2>

        {filteredCategories.map((category) => {
          const Icon = category.icon
          const isExpanded = expandedCategory === category.id

          return (
            <div key={category.id} className="card-dashboard rounded-xl overflow-hidden">
              <button
                onClick={() => toggleCategory(category.id)}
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
                  <p className="font-medium">{category.title}</p>
                  <p className="text-sm text-muted-foreground">{category.faqs.length} questions</p>
                </div>
                <ChevronDown className={cn(
                  "h-5 w-5 text-muted-foreground transition-transform",
                  isExpanded && "rotate-180"
                )} />
              </button>

              {isExpanded && (
                <div className="border-t border-border/50">
                  {category.faqs.map((faq, index) => {
                    const faqKey = `${category.id}-${index}`
                    const isFaqExpanded = expandedFaq === faqKey

                    return (
                      <div
                        key={faqKey}
                        className={cn(
                          "border-b border-border/50 last:border-b-0",
                          isFaqExpanded && "bg-muted/30"
                        )}
                      >
                        <button
                          onClick={() => toggleFaq(faqKey)}
                          className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/50 transition-colors"
                        >
                          <ChevronRight className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform shrink-0",
                            isFaqExpanded && "rotate-90"
                          )} />
                          <span className="font-medium text-sm">{faq.question}</span>
                        </button>
                        {isFaqExpanded && (
                          <div className="px-4 pb-4 pl-11">
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {faq.answer}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}

        {filteredCategories.length === 0 && searchQuery && (
          <div className="card-dashboard p-8 rounded-xl text-center">
            <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="font-medium">No results found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try different keywords or contact our support team
            </p>
          </div>
        )}
      </div>

      {/* Contact Support */}
      <div className="card-dashboard p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-6">Still need help?</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {contactOptions.map((option, index) => {
            const Icon = option.icon
            return (
              <div
                key={index}
                className="p-4 rounded-xl border border-border/50 hover:border-primary/50 hover:bg-muted/50 transition-colors"
              >
                <div className="p-2.5 rounded-lg bg-primary/10 w-fit mb-3">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <p className="font-medium">{option.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                <p className="text-sm font-medium text-primary mt-3">{option.action}</p>
                <p className="text-xs text-muted-foreground mt-1">{option.available}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Useful Links */}
      <div className="card-dashboard p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-4">Useful Links</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <Link
            to="/settings/profile"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <Building2 className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Hospital Profile Settings</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
          </Link>
          <Link
            to="/settings/users"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <Users className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">User Management</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
          </Link>
          <Link
            to="/settings/terms"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Terms of Service</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
          </Link>
          <Link
            to="/compliance"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <Shield className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Compliance Center</span>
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
