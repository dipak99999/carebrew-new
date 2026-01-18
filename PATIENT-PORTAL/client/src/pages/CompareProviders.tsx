import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { ArrowLeft, Plus, CheckCircle, Star, Award, User, Building2 } from 'lucide-react'
import { findCareService } from '@/services/find-care.service'
import { toast } from 'sonner'

export default function CompareProviders() {
  const [searchParams] = useSearchParams()
  const [providers, setProviders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProviders()
  }, [searchParams])

  const loadProviders = async () => {
    try {
      setLoading(true)
      // Get provider IDs from query params (e.g., ?ids=1,2,3)
      const idsParam = searchParams.get('ids')
      if (idsParam) {
        const ids = idsParam.split(',')
        const data = await findCareService.compareProviders(ids)
        setProviders(data)
      }
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load providers for comparison:', error)
      toast.error('Failed to load providers')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Fallback mock data if no providers loaded
  const mockProviders = providers.length > 0 ? providers : [
    {
      id: '1',
      name: 'Dr. Rajesh Patel',
      type: 'doctor',
      hospital: 'Apollo Chennai',
      rating: 4.9,
      reviews: 234,
      experience: '15 years',
      successRate: 98.2,
      waitTime: '2 weeks',
      verified: true,
      jci: true,
      languages: ['EN', 'HI', 'TA'],
      bypassCost: { min: 8000, max: 12000 },
    },
    {
      id: '2',
      name: 'Dr. Somchai Kumar',
      type: 'doctor',
      hospital: 'Fortis Mumbai',
      rating: 4.7,
      reviews: 189,
      experience: '12 years',
      successRate: 96.8,
      waitTime: '1 week',
      verified: true,
      jci: true,
      languages: ['EN', 'HI', 'MR'],
      bypassCost: { min: 7500, max: 10000 },
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/find-care">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Compare Providers</h1>
          <p className="text-muted-foreground">Side-by-side comparison</p>
        </div>
      </div>

      <div className="card-dashboard overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr>
              <th className="text-left p-4 font-medium bg-muted/50">Criteria</th>
              {mockProviders.map((provider) => (
                <th key={provider.id} className="p-4 bg-muted/50">
                  <div className="flex flex-col items-center gap-2">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>
                        {provider.type === 'doctor' ? <User /> : <Building2 />}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold">{provider.name}</span>
                    <span className="text-sm text-muted-foreground">{provider.hospital}</span>
                  </div>
                </th>
              ))}
              <th className="p-4 bg-muted/50">
                <Button variant="outline" size="sm" className="gap-1">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="p-4 font-medium">Rating</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="h-4 w-4 fill-warning text-warning" />
                    <span className="font-bold">{p.rating}</span>
                    <span className="text-sm text-muted-foreground">({p.reviews})</span>
                  </div>
                </td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4 font-medium">Experience</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center">{p.experience}</td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4 font-medium">Success Rate</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4">
                  <div className="flex items-center justify-center gap-2">
                    <Progress value={p.successRate} className="w-20 h-2" />
                    <span>{p.successRate}%</span>
                  </div>
                </td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4 font-medium">Cost (Bypass)</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center font-medium">
                  {formatCurrency(p.bypassCost.min)} - {formatCurrency(p.bypassCost.max)}
                </td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4 font-medium">Wait Time</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center">{p.waitTime}</td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4 font-medium">Verified</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center">
                  {p.verified ? (
                    <CheckCircle className="h-5 w-5 text-success mx-auto" />
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4 font-medium">JCI Accredited</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center">
                  {p.jci ? (
                    <Badge variant="verified" className="gap-1">
                      <Award className="h-3 w-3" />
                      Yes
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">No</span>
                  )}
                </td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4 font-medium">Languages</td>
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center">
                  {p.languages.join(', ')}
                </td>
              ))}
              <td />
            </tr>
            <tr>
              <td className="p-4" />
              {mockProviders.map((p) => (
                <td key={p.id} className="p-4 text-center">
                  <Button asChild>
                    <Link to={`/find-care/provider/${p.id}`}>Select</Link>
                  </Button>
                </td>
              ))}
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
