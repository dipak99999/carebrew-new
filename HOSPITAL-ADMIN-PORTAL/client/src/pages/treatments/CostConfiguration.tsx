import { useState } from 'react'
import {
  Search,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Package,
  Settings,
  Save,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency } from '@/lib/utils'
import { useTreatments } from '@/hooks/useTreatments'

// Mock cost data
const treatmentCosts = [
  { id: 'TC-001', name: 'Cardiac Bypass Surgery', category: 'Cardiology', baseCost: 40000, status: 'active' },
  { id: 'TC-002', name: 'Total Knee Replacement', category: 'Orthopedics', baseCost: 25000, status: 'active' },
  { id: 'TC-003', name: 'Hip Replacement', category: 'Orthopedics', baseCost: 28000, status: 'active' },
  { id: 'TC-004', name: 'Spinal Fusion', category: 'Neurology', baseCost: 50000, status: 'active' },
  { id: 'TC-005', name: 'Cardiac Stenting', category: 'Cardiology', baseCost: 15000, status: 'active' },
  { id: 'TC-006', name: 'Breast Cancer Treatment', category: 'Oncology', baseCost: 35000, status: 'inactive' },
]

const additionalServices = [
  { id: 'AS-001', name: 'Private Room (per day)', category: 'Accommodation', cost: 500, status: 'active' },
  { id: 'AS-002', name: 'Shared Room (per day)', category: 'Accommodation', cost: 200, status: 'active' },
  { id: 'AS-003', name: 'Airport Transfer (one-way)', category: 'Transport', cost: 150, status: 'active' },
  { id: 'AS-004', name: 'Airport Transfer (round-trip)', category: 'Transport', cost: 250, status: 'active' },
  { id: 'AS-005', name: 'Interpreter Service (per day)', category: 'Support', cost: 200, status: 'active' },
  { id: 'AS-006', name: 'Companion Accommodation (per night)', category: 'Accommodation', cost: 150, status: 'active' },
]

const pricingRules = [
  { id: 'PR-001', name: 'International Patient Markup', type: 'percentage', value: 10, appliesTo: 'All Treatments', status: 'active' },
  { id: 'PR-002', name: 'Insurance Discount', type: 'percentage', value: -5, appliesTo: 'Insured Patients', status: 'active' },
  { id: 'PR-003', name: 'Peak Season Surcharge', type: 'percentage', value: 15, appliesTo: 'All Services', status: 'inactive' },
]

export default function CostConfiguration() {
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // Fetch treatments for reference data
  const { data: treatmentsData, isLoading } = useTreatments()
  const treatments = (() => { const d = treatmentsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  // Get unique treatment types from actual data
  const treatmentTypes = Array.from(new Set(treatments.map(t => t.treatmentName)))
  const treatmentCostsFromData = treatmentTypes.map((name, index) => {
    const treatmentsOfType = treatments.filter(t => t.treatmentName === name)
    const avgCost = treatmentsOfType.reduce((sum, t) => sum + t.totalCost, 0) / treatmentsOfType.length
    return {
      id: `TC-${String(index + 1).padStart(3, '0')}`,
      name,
      category: 'Medical',
      baseCost: avgCost,
      status: 'active'
    }
  })

  // Use real data if available, otherwise use mock data
  const treatmentCostsToDisplay = treatmentCostsFromData.length > 0 ? treatmentCostsFromData : treatmentCosts

  const filteredTreatments = treatmentCostsToDisplay.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cost Configuration</h1>
          <p className="text-muted-foreground">Manage treatment costs, services, and pricing rules</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Cost Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Cost Item</DialogTitle>
              <DialogDescription>
                Add a new treatment cost or additional service
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="treatment">Treatment Cost</SelectItem>
                    <SelectItem value="service">Additional Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input placeholder="e.g., Cardiac Bypass Surgery" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cardiology">Cardiology</SelectItem>
                    <SelectItem value="orthopedics">Orthopedics</SelectItem>
                    <SelectItem value="neurology">Neurology</SelectItem>
                    <SelectItem value="oncology">Oncology</SelectItem>
                    <SelectItem value="accommodation">Accommodation</SelectItem>
                    <SelectItem value="transport">Transport</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Base Cost (USD)</Label>
                <Input type="number" placeholder="e.g., 25000" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setIsAddDialogOpen(false)}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Treatment Types</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : treatmentCostsToDisplay.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Package className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Additional Services</p>
                <p className="text-2xl font-bold">{additionalServices.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Settings className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Rules</p>
                <p className="text-2xl font-bold">{pricingRules.filter((r) => r.status === 'active').length}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <DollarSign className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Treatment Cost</p>
                <p className="text-2xl font-bold">
                  {isLoading ? '-' : formatCurrency(
                    treatmentCostsToDisplay.reduce((sum, t) => sum + t.baseCost, 0) / (treatmentCostsToDisplay.length || 1)
                  )}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <DollarSign className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="treatments" className="space-y-4">
        <TabsList>
          <TabsTrigger value="treatments">Treatment Costs</TabsTrigger>
          <TabsTrigger value="services">Additional Services</TabsTrigger>
          <TabsTrigger value="rules">Pricing Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="treatments" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Treatment Costs</CardTitle>
                  <CardDescription>Base costs for all treatment types</CardDescription>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search treatments..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredTreatments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-muted-foreground">No treatment costs found</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {searchQuery ? 'Try adjusting your search' : 'Add your first cost item to get started'}
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Treatment Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Base Cost</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTreatments.map((treatment) => (
                      <TableRow key={treatment.id}>
                        <TableCell className="font-mono text-sm">{treatment.id}</TableCell>
                        <TableCell className="font-medium">{treatment.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{treatment.category}</Badge>
                        </TableCell>
                        <TableCell className="font-semibold">{formatCurrency(treatment.baseCost)}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              treatment.status === 'active'
                                ? 'bg-success/15 text-success'
                                : 'bg-muted text-muted-foreground'
                            }
                          >
                            {treatment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Additional Services</CardTitle>
              <CardDescription>Optional services that can be added to proposals</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Service Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {additionalServices.map((service) => (
                    <TableRow key={service.id}>
                      <TableCell className="font-mono text-sm">{service.id}</TableCell>
                      <TableCell className="font-medium">{service.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{service.category}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold">{formatCurrency(service.cost)}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            service.status === 'active'
                              ? 'bg-success/15 text-success'
                              : 'bg-muted text-muted-foreground'
                          }
                        >
                          {service.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pricing Rules</CardTitle>
                  <CardDescription>Automated pricing adjustments and discounts</CardDescription>
                </div>
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Applies To</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pricingRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell className="font-mono text-sm">{rule.id}</TableCell>
                      <TableCell className="font-medium">{rule.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{rule.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className={rule.value > 0 ? 'text-destructive' : 'text-success'}>
                          {rule.value > 0 ? '+' : ''}
                          {rule.value}%
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{rule.appliesTo}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            rule.status === 'active'
                              ? 'bg-success/15 text-success'
                              : 'bg-muted text-muted-foreground'
                          }
                        >
                          {rule.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
