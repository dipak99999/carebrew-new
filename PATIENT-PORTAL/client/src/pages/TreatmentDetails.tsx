import { Link, useParams } from 'react-router-dom'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Building2,
  User,
  Calendar,
  Clock,
  CheckCircle,
  Link as LinkIcon,
  ExternalLink,
  FileText,
  DollarSign,
  Shield,
} from 'lucide-react'

const mockTreatment = {
  id: '1',
  procedure: 'Cardiac Bypass Surgery (CABG)',
  hospital: 'Apollo Hospital',
  location: 'Chennai, India',
  doctor: 'Dr. Rajesh Patel',
  specialty: 'Interventional Cardiologist',
  status: 'pending',
  proposedDate: '2024-02-15',
  contractAddress: '0x8a7b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
  breakdown: [
    { item: 'Surgery & Surgeon Fee', cost: 5500 },
    { item: 'Anesthesia', cost: 800 },
    { item: 'Hospital Stay (7 days)', cost: 2800 },
    { item: 'ICU Charges (2 days)', cost: 1200 },
    { item: 'Medications & Consumables', cost: 1500 },
    { item: 'Pre-op Investigations', cost: 400 },
    { item: 'Post-op Physiotherapy', cost: 300 },
  ],
  timeline: [
    { phase: 'Confirm', date: 'Today', status: 'current' },
    { phase: 'Arrive', date: 'Feb 12', status: 'pending' },
    { phase: 'Pre-op', date: 'Feb 13', status: 'pending' },
    { phase: 'Surgery', date: 'Feb 15', status: 'pending' },
    { phase: 'Recovery', date: 'Feb 15-22', status: 'pending' },
    { phase: 'Discharge', date: 'Feb 22', status: 'pending' },
  ],
  procedureSteps: [
    {
      phase: 'Pre-operative',
      steps: [
        'Consultation & assessment - Day 1',
        'Pre-op tests (blood, echo, angio) - Day 1-2',
        'Anesthesia evaluation - Day 2',
      ],
    },
    {
      phase: 'Surgery',
      steps: [
        'Triple vessel CABG - Day 3 (4-6 hours)',
        'ICU stay - Day 3-5 (48-72 hours)',
      ],
    },
    {
      phase: 'Post-operative',
      steps: [
        'Ward stay - Day 5-10',
        'Physiotherapy & rehabilitation',
        'Discharge & follow-up plan - Day 10',
      ],
    },
  ],
}

export default function TreatmentDetails() {
  const { id } = useParams()
  const totalCost = mockTreatment.breakdown.reduce((sum, item) => sum + item.cost, 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/treatments">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{mockTreatment.procedure}</h1>
          <p className="text-muted-foreground">{mockTreatment.hospital}, {mockTreatment.location}</p>
        </div>
      </div>

      {/* Provider Info */}
      <div className="card-dashboard p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/10">
            <User className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">{mockTreatment.doctor}</h3>
            <p className="text-sm text-muted-foreground">{mockTreatment.specialty}</p>
          </div>
          <Badge variant="warning" className="ml-auto gap-1">
            <Clock className="h-3 w-3" />
            Awaiting Confirmation
          </Badge>
        </div>
      </div>

      {/* Timeline */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">Treatment Timeline</h2>
        <div className="flex items-center justify-between">
          {mockTreatment.timeline.map((step, index) => (
            <div key={step.phase} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step.status === 'current'
                    ? 'bg-primary text-white'
                    : step.status === 'completed'
                    ? 'bg-success text-white'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {step.status === 'completed' ? <CheckCircle className="h-4 w-4" /> : index + 1}
              </div>
              <span className="text-xs font-medium mt-2">{step.phase}</span>
              <span className="text-[10px] text-muted-foreground">{step.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Procedure Breakdown */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">
          <FileText className="h-5 w-5 inline mr-2 text-primary" />
          Procedure Breakdown
        </h2>
        <div className="space-y-4">
          {mockTreatment.procedureSteps.map((phase) => (
            <div key={phase.phase}>
              <h3 className="font-medium text-primary mb-2">{phase.phase}</h3>
              <ul className="space-y-1.5 ml-4">
                {phase.steps.map((step, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Transparency */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">
          <DollarSign className="h-5 w-5 inline mr-2 text-primary" />
          Cost Transparency
        </h2>
        <div className="space-y-2">
          {mockTreatment.breakdown.map((item) => (
            <div key={item.item} className="flex justify-between py-2 border-b border-border/50 last:border-0">
              <span>{item.item}</span>
              <span className="font-medium">{formatCurrency(item.cost)}</span>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between py-2 text-lg">
            <span className="font-semibold">Total (All-Inclusive)</span>
            <span className="font-bold text-primary">{formatCurrency(totalCost)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-success/10 text-sm">
          <CheckCircle className="h-4 w-4 text-success" />
          <span>No hidden charges guarantee • Price locked via smart contract</span>
        </div>
      </div>

      {/* Blockchain Contract */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">
          <Shield className="h-5 w-5 inline mr-2 text-primary" />
          Blockchain Contract
        </h2>
        <div className="p-4 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Contract Address</span>
            <div className="flex items-center gap-2">
              <code className="text-xs text-primary">{mockTreatment.contractAddress.slice(0, 20)}...</code>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <ExternalLink className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Status: Pending Patient Signature</p>
        </div>
        <Button variant="link" className="mt-2 p-0">View Full Contract</Button>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="outline" className="flex-1">Decline</Button>
        <Button variant="outline" className="flex-1">Negotiate</Button>
        <Button className="flex-1">Accept & Sign</Button>
      </div>
    </div>
  )
}
