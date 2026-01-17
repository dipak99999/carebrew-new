import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { FileText, Download, CheckCircle2, AlertTriangle, Shield, Calendar } from 'lucide-react'

const complianceFrameworks = [
  { name: 'HIPAA', status: 'Compliant', score: 98, lastAudit: '2024-02-15', nextAudit: '2024-08-15' },
  { name: 'GDPR', status: 'Compliant', score: 95, lastAudit: '2024-01-20', nextAudit: '2024-07-20' },
  { name: 'SOC 2 Type II', status: 'In Progress', score: 82, lastAudit: '2023-12-01', nextAudit: '2024-06-01' },
  { name: 'ISO 27001', status: 'Compliant', score: 96, lastAudit: '2024-03-01', nextAudit: '2024-09-01' },
]

const recentReports = [
  { name: 'HIPAA Compliance Report Q1 2024', date: '2024-03-10', type: 'Quarterly', status: 'Generated' },
  { name: 'GDPR Data Processing Audit', date: '2024-03-05', type: 'Audit', status: 'Generated' },
  { name: 'SOC 2 Readiness Assessment', date: '2024-02-28', type: 'Assessment', status: 'Generated' },
  { name: 'Security Controls Review', date: '2024-02-15', type: 'Review', status: 'Generated' },
]

export default function ComplianceReports() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Compliance Reports</h1>
          <p className="text-muted-foreground">HIPAA, GDPR, and regulatory compliance</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {complianceFrameworks.map((framework) => (
          <Card key={framework.name}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{framework.name}</h3>
                <Badge variant={framework.status === 'Compliant' ? 'success' : 'warning'}>
                  {framework.status === 'Compliant' ? (
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                  ) : (
                    <AlertTriangle className="h-3 w-3 mr-1" />
                  )}
                  {framework.status}
                </Badge>
              </div>
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Compliance Score</span>
                  <span className="font-medium">{framework.score}%</span>
                </div>
                <Progress value={framework.score} className="h-2" />
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>Last Audit</span>
                  <span>{framework.lastAudit}</span>
                </div>
                <div className="flex justify-between">
                  <span>Next Audit</span>
                  <span>{framework.nextAudit}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentReports.map((report) => (
              <div key={report.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">{report.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      {report.date}
                      <Badge variant="outline" className="text-xs">{report.type}</Badge>
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
