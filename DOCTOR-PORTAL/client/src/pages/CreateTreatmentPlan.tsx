import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Send,
  DollarSign,
  Calendar,
  Clock,
  AlertCircle,
  Shield,
  FileText,
  User,
} from 'lucide-react'

interface CostItem {
  id: string
  category: string
  description: string
  amount: number
}

const defaultCostCategories = [
  'Surgery Fee',
  'Anesthesia',
  'Hospital Stay',
  'Medications',
  'Lab Tests',
  'Imaging',
  'Medical Supplies',
  'Follow-up Care',
  'Other',
]

export default function CreateTreatmentPlan() {
  const [searchParams] = useSearchParams()
  const caseId = searchParams.get('case')

  const [procedure, setProcedure] = useState('')
  const [description, setDescription] = useState('')
  const [timeline, setTimeline] = useState('')
  const [hospitalStay, setHospitalStay] = useState('')
  const [recoveryTime, setRecoveryTime] = useState('')
  const [risks, setRisks] = useState('')
  const [notes, setNotes] = useState('')

  const [costItems, setCostItems] = useState<CostItem[]>([
    { id: '1', category: 'Surgery Fee', description: 'Primary surgical procedure', amount: 8000 },
    { id: '2', category: 'Anesthesia', description: 'General anesthesia', amount: 1500 },
    { id: '3', category: 'Hospital Stay', description: '5 days ICU + Ward', amount: 2000 },
  ])

  const totalCost = costItems.reduce((sum, item) => sum + item.amount, 0)

  const addCostItem = () => {
    setCostItems([
      ...costItems,
      { id: Date.now().toString(), category: '', description: '', amount: 0 },
    ])
  }

  const removeCostItem = (id: string) => {
    setCostItems(costItems.filter((item) => item.id !== id))
  }

  const updateCostItem = (id: string, field: keyof CostItem, value: string | number) => {
    setCostItems(
      costItems.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/treatments">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Create Treatment Plan</h1>
          <p className="text-muted-foreground">Build a detailed treatment proposal</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          <Button>
            <Send className="h-4 w-4 mr-2" />
            Send to Patient
          </Button>
        </div>
      </div>

      {/* Patient Info (if from a case) */}
      {caseId && (
        <div className="card-dashboard p-4 bg-primary/5 border-primary/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Creating plan for: John Smith</p>
              <p className="text-sm text-muted-foreground">Case #1 - Cardiac Bypass Surgery</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Procedure Details */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4">Procedure Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Procedure Name</label>
                <Input
                  value={procedure}
                  onChange={(e) => setProcedure(e.target.value)}
                  placeholder="e.g., Coronary Artery Bypass Grafting (CABG)"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed description of the procedure..."
                  rows={4}
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Procedure Duration</label>
                  <Input
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    placeholder="e.g., 4-6 hours"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Hospital Stay</label>
                  <Input
                    value={hospitalStay}
                    onChange={(e) => setHospitalStay(e.target.value)}
                    placeholder="e.g., 5-7 days"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Recovery Time</label>
                  <Input
                    value={recoveryTime}
                    onChange={(e) => setRecoveryTime(e.target.value)}
                    placeholder="e.g., 6-8 weeks"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cost Builder */}
          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Cost Breakdown</h2>
              <Button variant="outline" size="sm" onClick={addCostItem}>
                <Plus className="h-4 w-4 mr-1" />
                Add Item
              </Button>
            </div>
            <div className="space-y-3">
              {costItems.map((item, index) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-3 items-start p-3 rounded-lg bg-muted/50"
                >
                  <div className="col-span-3">
                    <Select
                      value={item.category}
                      onValueChange={(value) => updateCostItem(item.id, 'category', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {defaultCostCategories.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-6">
                    <Input
                      value={item.description}
                      onChange={(e) => updateCostItem(item.id, 'description', e.target.value)}
                      placeholder="Description"
                    />
                  </div>
                  <div className="col-span-2">
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        value={item.amount}
                        onChange={(e) => updateCostItem(item.id, 'amount', Number(e.target.value))}
                        className="pl-8"
                      />
                    </div>
                  </div>
                  <div className="col-span-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCostItem(item.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex items-center justify-between">
              <span className="font-semibold">Total Estimated Cost</span>
              <span className="text-2xl font-bold text-primary">{formatCurrency(totalCost)}</span>
            </div>
          </div>

          {/* Risks & Considerations */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              Risks & Considerations
            </h2>
            <Textarea
              value={risks}
              onChange={(e) => setRisks(e.target.value)}
              placeholder="List potential risks, complications, and important considerations..."
              rows={4}
            />
          </div>

          {/* Additional Notes */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4">Additional Notes</h2>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional information for the patient..."
              rows={3}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Plan Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Total Cost</span>
                <span className="font-bold text-lg">{formatCurrency(totalCost)}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Line Items</span>
                <span className="font-medium">{costItems.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant="secondary">Draft</Badge>
              </div>
            </div>
          </div>

          {/* Blockchain Info */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Blockchain Verification
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Once sent, this treatment plan will be recorded on the blockchain for transparency
              and immutability.
            </p>
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-xs text-muted-foreground">
                All revisions will be tracked and visible to the patient.
              </p>
            </div>
          </div>

          {/* Templates */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-3">Quick Templates</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" size="sm">
                <FileText className="h-4 w-4 mr-2" />
                CABG Standard
              </Button>
              <Button variant="outline" className="w-full justify-start" size="sm">
                <FileText className="h-4 w-4 mr-2" />
                Angioplasty Single
              </Button>
              <Button variant="outline" className="w-full justify-start" size="sm">
                <FileText className="h-4 w-4 mr-2" />
                Valve Replacement
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <Button className="w-full">
              <Send className="h-4 w-4 mr-2" />
              Send to Patient
            </Button>
            <Button variant="outline" className="w-full">
              <Save className="h-4 w-4 mr-2" />
              Save as Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
