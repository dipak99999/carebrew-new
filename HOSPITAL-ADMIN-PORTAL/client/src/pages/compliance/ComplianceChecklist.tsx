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
  Loader2,
  XCircle,
  Download,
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
import { useComplianceChecklist, useComplianceScore, useGenerateComplianceReport } from '@/hooks/useCompliance'

const categoryIcons: Record<string, any> = {
  'patient-safety': Heart,
  'staff-credentials': Users,
  'facility-standards': Building,
  'data-privacy': Shield,
  'quality-assurance': Zap,
}

const priorityConfig = {
  high: { label: 'High', className: 'bg-destructive/15 text-destructive' },
  medium: { label: 'Medium', className: 'bg-warning/15 text-warning' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
}

export default function ComplianceChecklist() {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([])

  // Fetch compliance checklist and score
  const { data: checklistData, isLoading, error } = useComplianceChecklist()
  const { data: complianceScore } = useComplianceScore()
  const generateReport = useGenerateComplianceReport()

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  // Calculate stats from API data
  const checklist = checklistData?.categories || []
  const totalItems = checklist.reduce((sum: number, cat: any) => sum + cat.items.length, 0)
  const completedItems = checklist.reduce(
    (sum: number, cat: any) => sum + cat.items.filter((item: any) => item.completed).length,
    0
  )
  const overallProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0

  const highPriorityPending = checklist
    .flatMap((cat: any) => cat.items)
    .filter((item: any) => !item.completed && item.priority === 'high').length

  const handleGenerateReport = async () => {
    await generateReport.mutateAsync()
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-destructive">
              <XCircle className="h-12 w-12 mx-auto mb-4" />
              <p>Failed to load compliance checklist. Please try again later.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compliance Checklist</h1>
          <p className="text-muted-foreground">Track compliance requirements and tasks</p>
        </div>
        <Button onClick={handleGenerateReport} disabled={generateReport.isPending}>
          {generateReport.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Download className="h-4 w-4 mr-2" />
          )}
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
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{overallProgress}%</p>
                )}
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
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{completedItems}/{totalItems}</p>
                )}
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
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{totalItems - completedItems}</p>
                )}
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
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{highPriorityPending}</p>
                )}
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
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : checklist.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No checklist items available</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          checklist.map((category: any) => {
            const Icon = categoryIcons[category.id] || Shield
            const categoryCompleted = category.items.filter((item: any) => item.completed).length
            const categoryProgress = category.items.length > 0
              ? Math.round((categoryCompleted / category.items.length) * 100)
              : 0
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
                        {category.items.map((item: any) => (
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
                                disabled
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
          })
        )}
      </div>
    </div>
  )
}
