import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { DollarSign, Percent, Building2, Briefcase, Edit2 } from 'lucide-react'

const transactionFees = [
  { type: 'Treatment Booking', fee: '2.5%', minFee: '$5', maxFee: '$100' },
  { type: 'Record Access', fee: '$0.50', minFee: '-', maxFee: '-' },
  { type: 'Insurance Claim', fee: '1.5%', minFee: '$2', maxFee: '$50' },
  { type: 'API Access', fee: '$0.01', minFee: '-', maxFee: '-' },
]

const subscriptionTiers = [
  { name: 'Hospital Basic', price: '$1,000', features: ['Up to 100 beds', 'Basic analytics', 'Email support'] },
  { name: 'Hospital Professional', price: '$2,500', features: ['Up to 500 beds', 'Advanced analytics', 'Priority support'] },
  { name: 'Hospital Enterprise', price: '$5,000', features: ['Unlimited beds', 'Custom integrations', 'Dedicated support'] },
  { name: 'Agency Basic', price: '$100', features: ['Up to 50 patients/mo', 'Basic reports'] },
  { name: 'Agency Premium', price: '$500', features: ['Unlimited patients', 'Advanced reports', 'API access'] },
]

export default function PricingConfiguration() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pricing Configuration</h1>
          <p className="text-muted-foreground">Manage transaction fees and subscription tiers</p>
        </div>
        <Button>
          <DollarSign className="h-4 w-4 mr-2" />
          Add Tier
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Percent className="h-5 w-5" />
              Transaction Fees
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactionFees.map((fee) => (
                <div key={fee.type} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="font-medium">{fee.type}</p>
                    <p className="text-xs text-muted-foreground">
                      Min: {fee.minFee} | Max: {fee.maxFee}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-lg font-bold">
                      {fee.fee}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Subscription Tiers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {subscriptionTiers.map((tier) => (
                <div key={tier.name} className="p-3 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{tier.name}</h4>
                    <Badge className="text-lg">{tier.price}/mo</Badge>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {tier.features.map((feature) => (
                      <Badge key={feature} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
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
