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
  Calendar,
  User,
  HelpCircle,
  ExternalLink,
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
    id: 'account',
    title: 'Account & Profile',
    icon: User,
    description: 'Manage your account settings and profile information',
    faqs: [
      {
        question: 'How do I update my profile information?',
        answer: 'Go to Profile from the sidebar menu. You can edit your personal details, contact information, and medical profile by clicking on the respective sections.',
      },
      {
        question: 'How do I change my password?',
        answer: 'Navigate to Settings > Security & Privacy. Click on "Change Password" and follow the instructions to set a new password.',
      },
      {
        question: 'How do I enable two-factor authentication?',
        answer: 'Go to Settings > Security & Privacy and toggle on "Two-Factor Authentication". You\'ll need to verify your phone number to enable this feature.',
      },
      {
        question: 'Can I delete my account?',
        answer: 'Yes, you can delete your account from Settings > Danger Zone. Please note that this action is irreversible and all your data will be permanently deleted.',
      },
    ],
  },
  {
    id: 'appointments',
    title: 'Appointments',
    icon: Calendar,
    description: 'Book, manage, and track your medical appointments',
    faqs: [
      {
        question: 'How do I book an appointment?',
        answer: 'Go to "Find Care" from the sidebar, search for a doctor or specialty, and click "Book Appointment" on the provider\'s profile. Select your preferred date and time.',
      },
      {
        question: 'How do I cancel or reschedule an appointment?',
        answer: 'Go to "My Treatments" and find your appointment. Click on it to view details, then use the "Reschedule" or "Cancel" buttons. Note that cancellations within 24 hours may incur a fee.',
      },
      {
        question: 'How do I join a video consultation?',
        answer: 'When your appointment time arrives, go to "My Treatments" and click "Join Call" on your scheduled teleconsultation. Make sure you have a stable internet connection and your camera/microphone are working.',
      },
      {
        question: 'Can I book appointments for family members?',
        answer: 'Currently, each patient needs their own CareBrew+ account. You can help family members create their accounts and manage their appointments from their respective profiles.',
      },
    ],
  },
  {
    id: 'records',
    title: 'Medical Records',
    icon: FileText,
    description: 'Access and manage your health documents',
    faqs: [
      {
        question: 'How do I upload medical records?',
        answer: 'Go to "Health Wallet" and click "Upload Records". You can upload documents in PDF, JPG, or PNG format. Add relevant tags and descriptions for easy searching later.',
      },
      {
        question: 'How do I share my records with a doctor?',
        answer: 'Navigate to "Share Records" from the sidebar. Select the records you want to share, choose the healthcare provider, and set an expiry date for access. You can revoke access anytime.',
      },
      {
        question: 'Are my medical records secure?',
        answer: 'Yes, all your medical records are encrypted and stored securely. Only you can decide who has access to your records, and all access is logged for your review.',
      },
      {
        question: 'Can I download my records?',
        answer: 'Yes, you can download any of your uploaded records from the Health Wallet. Click on a record and select "Download" to save it to your device.',
      },
    ],
  },
  {
    id: 'billing',
    title: 'Billing & Payments',
    icon: CreditCard,
    description: 'Understand your bills and payment options',
    faqs: [
      {
        question: 'What payment methods are accepted?',
        answer: 'We accept credit/debit cards (Visa, MasterCard, American Express), UPI payments, net banking, and popular digital wallets. You can manage your payment methods in Settings.',
      },
      {
        question: 'How do I view my billing history?',
        answer: 'Go to "Billing" from the sidebar to see all your past transactions, invoices, and payment receipts. You can download invoices for your records.',
      },
      {
        question: 'How do I claim insurance?',
        answer: 'Navigate to "Insurance Claims" from the sidebar. Upload your insurance details and submit claims for eligible treatments. We\'ll handle the coordination with your insurance provider.',
      },
      {
        question: 'What is your refund policy?',
        answer: 'Refunds for cancelled appointments are processed within 5-7 business days. Cancellations made within 24 hours of the appointment may be subject to a cancellation fee.',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy & Security',
    icon: Shield,
    description: 'Learn about how we protect your data',
    faqs: [
      {
        question: 'How is my data protected?',
        answer: 'We use industry-standard encryption (AES-256) for all data at rest and in transit. Our servers are hosted in secure, HIPAA-compliant data centers with 24/7 monitoring.',
      },
      {
        question: 'Who can see my medical information?',
        answer: 'Only you control who sees your medical information. Healthcare providers can only access records you explicitly share with them, and all access is time-limited and logged.',
      },
      {
        question: 'How do I report a security concern?',
        answer: 'If you notice any suspicious activity on your account or have security concerns, please contact our security team immediately at security@carebrew.com or use the "Report Issue" feature.',
      },
      {
        question: 'What happens to my data if I delete my account?',
        answer: 'When you delete your account, all your personal data is permanently removed from our systems within 30 days. Some anonymized data may be retained for analytics purposes.',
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
    action: 'support@carebrew.com',
    available: 'Response within 24 hours',
  },
]

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedCategory, setExpandedCategory] = useState<string | null>('account')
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {faqCategories.slice(0, 4).map((category) => {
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
            to="/settings/security"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <Shield className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Security & Privacy Settings</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
          </Link>
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Terms of Service</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Privacy Policy</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
          <a
            href="#"
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <FileText className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium">Cookie Policy</span>
            <ExternalLink className="h-4 w-4 text-muted-foreground ml-auto" />
          </a>
        </div>
      </div>

      {/* Version */}
      <p className="text-center text-sm text-muted-foreground pb-4">
        CareBrew+ Patient Portal v1.0.0
      </p>
    </div>
  )
}
