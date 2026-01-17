import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Globe, MapPin, Users, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const countryData = [
  { country: 'India', users: 45000, hospitals: 1200, revenue: '$850K' },
  { country: 'UAE', users: 28000, hospitals: 450, revenue: '$620K' },
  { country: 'Thailand', users: 22000, hospitals: 380, revenue: '$480K' },
  { country: 'Singapore', users: 15000, hospitals: 120, revenue: '$350K' },
  { country: 'Malaysia', users: 8500, hospitals: 95, revenue: '$180K' },
]

const regionChart = [
  { region: 'South Asia', value: 52000 },
  { region: 'Middle East', value: 35000 },
  { region: 'SE Asia', value: 28000 },
  { region: 'Europe', value: 6500 },
  { region: 'Americas', value: 3000 },
]

const stats = {
  totalCountries: 42,
  topCountry: 'India',
  growingRegion: 'Middle East',
  newMarkets: 5,
}

export default function GeographicAnalytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Geographic Analytics</h1>
        <p className="text-muted-foreground">User distribution by country and region</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-4">
              <Globe className="h-5 w-5 text-primary" />
            </div>
            <p className="text-2xl font-bold">{stats.totalCountries}</p>
            <p className="text-sm text-muted-foreground">Countries</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 mb-4">
              <MapPin className="h-5 w-5 text-success" />
            </div>
            <p className="text-2xl font-bold">{stats.topCountry}</p>
            <p className="text-sm text-muted-foreground">Top Country</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 mb-4">
              <TrendingUp className="h-5 w-5 text-info" />
            </div>
            <p className="text-2xl font-bold">{stats.growingRegion}</p>
            <p className="text-sm text-muted-foreground">Fastest Growing</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10 mb-4">
              <Users className="h-5 w-5 text-warning" />
            </div>
            <p className="text-2xl font-bold">{stats.newMarkets}</p>
            <p className="text-sm text-muted-foreground">New Markets</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Users by Region</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionChart} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" />
                  <YAxis dataKey="region" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3d9970" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Countries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {countryData.map((country, index) => (
                <div key={country.country} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium">{country.country}</p>
                      <p className="text-xs text-muted-foreground">{country.hospitals} hospitals</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{country.users.toLocaleString()} users</p>
                    <p className="text-xs text-success">{country.revenue}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
