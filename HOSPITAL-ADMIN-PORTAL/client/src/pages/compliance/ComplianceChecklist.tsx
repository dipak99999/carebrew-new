import { useState } from 'react'
import {
  CheckCircle,
  Circle,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  FileText,
  Shield,
  Users,
  Building,
  Heart,
  Zap,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

// Mock checklist data
const complianceCategories = [
  {
    id: 'patient-safety',
    name: 'Patient Safety',
    icon: Heart,
    items: [
      { id: 'ps-1', text: 'Patient identification protocols in place', completed: true, priority: 'high' },
      { id: 'ps-2', text: 'Medication safety procedures documented', completed: true, priority: 'high' },
      { id: 'ps-3', text: 'Fall prevention measures implemented', completed: true, priority: 'medium' },
      { id: 'ps-4', text: 'Infection control protocols updated', completed: false, priority: 'high' },
      { id: 'ps-5', text: 'Emergency response procedures tested', completed: true, priority: 'high' },
    ],
  },
  {
    id: 'staff-credentials',
    name: 'Staff Credentials',
    icon: Users,
    items: [
      { id: 'sc-1', text: 'All physician licenses verified', completed: true, priority: 'high' },
      { id: 'sc-2', text: 'Nursing credentials up to date', completed: true, priority: 'high' },
      { id: 'sc-3', text: 'Background checks completed', completed: true, priority: 'high' },
      { id: 'sc-4', text: 'Continuing education requirements met', completed: false, priority: 'medium' },
      { id: 'sc-5', text: 'Competency assessments documented', completed: false, priority: 'medium' },
    ],
  },
  {
    id: 'facility-standards',
    name: 'Facility Standards',
    icon: Building,
    items: [
      { id: 'fs-1', text: 'Fire safety inspection passed', completed: false, priority: 'high' },
      { id: 'fs-2', text: 'Equipment maintenance logs updated', completed: true, priority: 'medium' },
      { id: 'fs-3', text: 'Sanitation standards verified', completed: true, priority: 'high' },
      { id: 'fs-4', text: 'Accessibility compliance confirmed', completed: true, priority: 'medium' },
      { id: 'fs-5', text: 'Waste disposal procedures documented', completed: false, priority: 'high' },
    ],
  },
  {
    id: 'data-privacy',
    name: 'Data Privacy & Security',
    icon: Shield,
    items: [
      { id: 'dp-1', text: 'HIPAA policies reviewed', completed: true, priority: 'high' },
      { id: 'dp-2', text: 'Data encryption verified', completed: true, priority: 'high' },
      { id: 'dp-3', text: 'Access controls audited', completed: true, priority: 'high' },
      { id: 'dp-4', text: 'Breach response plan updated', completed: true, priority: 'high' },
      { id: 'dp-5', text: 'Staff privacy training completed', completed: false, priority: 'medium' },
    ],
  },
  {
    id: 'quality-assurance',
    name: 'Quality Assurance',
    icon: Zap,
    items: [
      { id: 'qa-1', text: 'Quality metrics reviewed', completed: true, priority: 'medium' },
      { id: 'qa-2', text: 'Patient satisfaction surveys analyzed', completed: true, priority: 'medium' },
      { id: 'qa-3', text: 'Adverse event reporting system active', completed: true, priority: 'high' },
      { id: 'qa-4', text: 'Performance improvement plans documented', completed: false, priority: 'medium' },
      { id: 'qa-5', text: 'Peer review processes established', completed: true, priority: 'medium' },
    ],
  },
]

const priorityConfig = {
  high: { label: 'High', className: 'bg-destructive/15 text-destructive' },
  medium: { label: 'Medium', className: 'bg-warning/15 text-warning' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
}

export default function ComplianceChecklist() {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    complianceCategories.map((c) => c.id)
  )
  const [checklist, setChecklist] = useState(complianceCategories)

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  const toggleItem = (categoryId: string, itemId: string) => {
    setChecklist((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              items: cat.items.map((item) =>
                item.id === itemId ? { ...item, completed: !item.completed } : item
              ),
            }
          : cat
      )
    )
  }

  const totalItems = checklist.reduce((sum, cat) => sum + cat.items.length, 0)
  const completedItems = checklist.reduce(
    (sum, cat) => sum + cat.items.filter((item) => item.completed).length,
    0
  )
  const overallProgress = Math.round((completedItems / totalItems) * 100)

  const highPriorityPending = checklist
    .flatMap((cat) => cat.items)
    .filter((item) => !item.completed && item.priority === 'high').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compliance Checklist</h1>
          <p className="text-muted-foreground">Track compliance requirements and tasks</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Progress</p>
                <p className="text-2xl font-bold">{overallProgress}%</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <CheckCircle className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{completedItems}/{totalItems}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{totalItems - completedItems}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">High Priority Pending</p>
                <p className="text-2xl font-bold">{highPriorityPending}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Overall Compliance</h3>
              <p className="text-sm text-muted-foreground">
                {completedItems} of {totalItems} items completed
              </p>
            </div>
            <div className="text-3xl font-bold text-primary">{overallProgress}%</div>
          </div>
          <Progress value={overallProgress} className="h-3" />
        </CardContent>
      </Card>

      {/* Checklist Categories */}
      <div className="space-y-4">
        {checklist.map((category) => {
          const Icon = category.icon
          const categoryCompleted = category.items.filter((item) => item.completed).length
          const categoryProgress = Math.round((categoryCompleted / category.items.length) * 100)
          const isExpanded = expandedCategories.includes(category.id)

          return (
            <Card key={category.id}>
              <Collapsible open={isExpanded} onOpenChange={() => toggleCategory(category.id)}>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isExpanded ? (
                          <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        )}
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{category.name}</CardTitle>
                          <CardDescription>
                            {categoryCompleted} of {category.items.length} completed
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-32">
                          <Progress value={categoryProgress} className="h-2" />
                        </div>
                        <Badge
                          className={
                            categoryProgress === 100
                              ? 'bg-success/15 text-success'
                              : 'bg-warning/15 text-warning'
                          }
                        >
                          {categoryProgress}%
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      {category.items.map((item) => (
                        <div
                          key={item.id}
                          className={cn(
                            'flex items-center justify-between p-3 rounded-lg border transition-colors',
                            item.completed ? 'bg-success/5 border-success/20' : 'hover:bg-muted/50'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={item.completed}
                              onCheckedChange={() => toggleItem(category.id, item.id)}
                            />
                            <span className={cn(item.completed && 'line-through text-muted-foreground')}>
                              {item.text}
                            </span>
                          </div>
                          <Badge className={cn(priorityConfig[item.priority as keyof typeof priorityConfig].className)}>
                            {priorityConfig[item.priority as keyof typeof priorityConfig].label}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
