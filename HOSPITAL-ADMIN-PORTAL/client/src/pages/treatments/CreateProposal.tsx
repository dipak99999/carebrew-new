import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, X, Calculator, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import { useCreateProposal } from '@/hooks/useTreatments'
import { usePatients } from '@/hooks/usePatients'
import { useDoctors } from '@/hooks/useDoctors'
import { toast } from 'sonner'

const treatmentTemplates = [
  { id: 'TPL-001', name: 'Cardiac Bypass Surgery', baseCost: 45000 },
  { id: 'TPL-002', name: 'Total Knee Replacement', baseCost: 28000 },
  { id: 'TPL-003', name: 'Hip Replacement', baseCost: 32000 },
  { id: 'TPL-004', name: 'Spinal Fusion', baseCost: 55000 },
  { id: 'TPL-005', name: 'Cardiac Stenting', baseCost: 18000 },
]

const additionalServices = [
  { id: 'SVC-001', name: 'Private Room Upgrade', cost: 500 },
  { id: 'SVC-002', name: 'Airport Transfer', cost: 150 },
  { id: 'SVC-003', name: 'Interpreter Service', cost: 200 },
  { id: 'SVC-004', name: 'Extended Stay (per day)', cost: 300 },
  { id: 'SVC-005', name: 'Companion Accommodation', cost: 250 },
]

export default function CreateProposal() {
  const navigate = useNavigate()

  // Form state
  const [selectedPatient, setSelectedPatient] = useState<string>('')
  const [selectedDoctor, setSelectedDoctor] = useState<string>('')
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [treatmentName, setTreatmentName] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [urgencyLevel, setUrgencyLevel] = useState<'routine' | 'urgent' | 'emergency'>('routine')
  const [estimatedDuration, setEstimatedDuration] = useState<string>('')
  const [validityPeriod, setValidityPeriod] = useState<string>('30')
  const [notes, setNotes] = useState<string>('')
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [customItems, setCustomItems] = useState<{ name: string; cost: number }[]>([])
  const [newItemName, setNewItemName] = useState('')
  const [newItemCost, setNewItemCost] = useState('')

  // Fetch data from API
  const { data: patientsData, isLoading: isLoadingPatients } = usePatients({ limit: 100 })
  const { data: doctorsData, isLoading: isLoadingDoctors } = useDoctors({ limit: 100, status: 'active' })
  const createProposalMutation = useCreateProposal()

  const patients = (() => { const d = patientsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()
  const doctors = (() => { const d = doctorsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  const template = treatmentTemplates.find((t) => t.id === selectedTemplate)
  const services = additionalServices.filter((s) => selectedServices.includes(s.id))

  const baseCost = template?.baseCost || 0
  const servicesCost = services.reduce((sum, s) => sum + s.cost, 0)
  const customCost = customItems.reduce((sum, item) => sum + item.cost, 0)
  const totalCost = baseCost + servicesCost + customCost

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    )
  }

  const addCustomItem = () => {
    if (newItemName.trim() && newItemCost) {
      setCustomItems([...customItems, { name: newItemName.trim(), cost: parseFloat(newItemCost) }])
      setNewItemName('')
      setNewItemCost('')
    }
  }

  const removeCustomItem = (index: number) => {
    setCustomItems(customItems.filter((_, i) => i !== index))
  }

  // Update treatment name when template changes
  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId)
    const selectedTemplate = treatmentTemplates.find((t) => t.id === templateId)
    if (selectedTemplate) {
      setTreatmentName(selectedTemplate.name)
    }
  }

  const handleSubmit = async () => {
    // Validation
    if (!selectedPatient) {
      toast.error('Please select a patient')
      return
    }
    if (!treatmentName) {
      toast.error('Please enter or select a treatment')
      return
    }
    if (!description) {
      toast.error('Please enter treatment description')
      return
    }
    if (!estimatedDuration) {
      toast.error('Please enter estimated duration')
      return
    }

    // Calculate validity date
    const validUntil = new Date()
    validUntil.setDate(validUntil.getDate() + parseInt(validityPeriod))

    // Build cost breakdown
    const costBreakdown = {
      baseTreatment: baseCost,
      additionalServices: services.map(s => ({ name: s.name, cost: s.cost })),
      customItems: customItems,
      total: totalCost,
    }

    // Create proposal
    await createProposalMutation.mutateAsync({
      patientId: selectedPatient,
      treatmentName,
      description,
      estimatedDuration: parseInt(estimatedDuration),
      estimatedCost: totalCost,
      costBreakdown,
      urgencyLevel,
      validUntil: validUntil.toISOString(),
      notes,
    })

    // Navigate to proposals list
    navigate('/treatments')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create Treatment Proposal</h1>
          <p className="text-muted-foreground">Generate a new treatment proposal for a patient</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Patient & Doctor Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Patient & Doctor</CardTitle>
              <CardDescription>Select the patient and attending doctor</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patient *</Label>
                  {isLoadingPatients ? (
                    <div className="flex items-center justify-center h-10">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  ) : (
                    <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select patient" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>
                            {patient.firstName} {patient.lastName} ({patient.patientNumber})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Attending Doctor</Label>
                  {isLoadingDoctors ? (
                    <div className="flex items-center justify-center h-10">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  ) : (
                    <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select doctor (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {doctors.map((doctor) => (
                          <SelectItem key={doctor.id} value={doctor.id}>
                            Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Treatment Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Treatment Details</CardTitle>
              <CardDescription>Select treatment type and customize</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Treatment Template</Label>
                <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select treatment template" />
                  </SelectTrigger>
                  <SelectContent>
                    {treatmentTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name} - {formatCurrency(template.baseCost)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Treatment Name *</Label>
                <Input
                  value={treatmentName}
                  onChange={(e) => setTreatmentName(e.target.value)}
                  placeholder="Enter treatment name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Urgency Level *</Label>
                  <Select value={urgencyLevel} onValueChange={(value: any) => setUrgencyLevel(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select urgency level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="routine">Routine</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Estimated Duration (days) *</Label>
                  <Input
                    type="number"
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(e.target.value)}
                    placeholder="e.g., 7"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Treatment Description *</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed description of the treatment procedure..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label>Additional Notes</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any specific notes or requirements for this treatment..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Services */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Services</CardTitle>
              <CardDescription>Select optional add-on services</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {additionalServices.map((service) => (
                  <div
                    key={service.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedServices.includes(service.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => toggleService(service.id)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{service.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(service.cost)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Custom Line Items */}
          <Card>
            <CardHeader>
              <CardTitle>Custom Line Items</CardTitle>
              <CardDescription>Add any custom costs or adjustments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Item description"
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={newItemCost}
                  onChange={(e) => setNewItemCost(e.target.value)}
                  placeholder="Cost"
                  className="w-32"
                />
                <Button type="button" onClick={addCustomItem}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {customItems.length > 0 && (
                <div className="space-y-2">
                  {customItems.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted/50 rounded-lg"
                    >
                      <span>{item.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{formatCurrency(item.cost)}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeCustomItem(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Cost Summary */}
        <div className="space-y-6">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Cost Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {template && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base Treatment</span>
                    <span className="font-medium">{formatCurrency(baseCost)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{template.name}</p>
                </div>
              )}

              {services.length > 0 && (
                <div className="space-y-2 pt-2 border-t">
                  <p className="text-sm font-medium">Additional Services</p>
                  {services.map((service) => (
                    <div key={service.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{service.name}</span>
                      <span>{formatCurrency(service.cost)}</span>
                    </div>
                  ))}
                </div>
              )}

              {customItems.length > 0 && (
                <div className="space-y-2 pt-2 border-t">
                  <p className="text-sm font-medium">Custom Items</p>
                  {customItems.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{item.name}</span>
                      <span>{formatCurrency(item.cost)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total Estimate</span>
                  <span className="text-2xl font-bold text-primary">
                    {formatCurrency(totalCost)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <div className="space-y-2">
                  <Label>Validity Period (days)</Label>
                  <Input
                    type="number"
                    value={validityPeriod}
                    onChange={(e) => setValidityPeriod(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-4">
                <Button
                  className="w-full"
                  onClick={handleSubmit}
                  disabled={createProposalMutation.isPending}
                >
                  {createProposalMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Proposal'
                  )}
                </Button>
                <Button variant="outline" className="w-full" onClick={() => navigate(-1)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
