# API Integration Templates

## Template 1: List/Table Pages (Invoices, Payments, etc.)

```typescript
// 1. Add imports at top
import { useInvoices, useCreateInvoice, useSendInvoice } from '@/hooks/useBilling';
import { toast } from 'sonner';

// 2. In component, replace mock data
export default function PageName() {
  const [filters, setFilters] = useState({ status: 'all' });

  // Fetch data
  const { data, isLoading, isError } = useInvoices(filters);
  const items = data?.data || mockData; // Keep mock as fallback

  // Mutations
  const createItem = useCreateInvoice();

  // Add loading/error states BEFORE return
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load data</p>
      </div>
    );
  }

  // Handle mutations
  const handleCreate = async (formData: any) => {
    try {
      await createItem.mutateAsync(formData);
      toast.success('Created successfully');
    } catch (error) {
      toast.error('Failed to create');
    }
  };

  return (
    // existing JSX
  );
}
```

## Template 2: Analytics/Dashboard Pages

```typescript
import { useAnalytics } from '@/hooks/useAnalytics';
import { toast } from 'sonner';

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState({
    startDate: '2025-01-01',
    endDate: '2025-12-31'
  });

  const { data, isLoading, isError } = useAnalytics(dateRange);
  const analyticsData = data || mockData;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load analytics</p>
      </div>
    );
  }

  return (
    // existing JSX
  );
}
```

## Template 3: Settings/Form Pages

```typescript
import { useAgencySettings, useUpdateAgencySettings } from '@/hooks/useSettings';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { data, isLoading, isError } = useAgencySettings();
  const settings = data || mockSettings;
  const updateSettings = useUpdateAgencySettings();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load settings</p>
      </div>
    );
  }

  const handleSubmit = async (formData: any) => {
    try {
      await updateSettings.mutateAsync(formData);
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  return (
    // existing JSX with updated button:
    <Button disabled={updateSettings.isPending}>
      {updateSettings.isPending ? 'Saving...' : 'Save Changes'}
    </Button>
  );
}
```

## Specific File Integrations

### Travel Pages

#### `/pages/travel/Visa.tsx`
```typescript
import { useTravelItems, useUpdateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';

const { data, isLoading, isError } = useTravelItems({ type: 'visa' });
const visas = data?.data || mockVisas;
const updateVisa = useUpdateTravelItem();
```

#### `/pages/travel/Flights.tsx`
```typescript
import { useTravelItems, useCreateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';

const { data, isLoading, isError } = useTravelItems({ type: 'flight' });
const flights = data?.data || mockFlights;
const createFlight = useCreateTravelItem();
```

#### `/pages/travel/Accommodation.tsx`
```typescript
import { useTravelItems, useCreateTravelItem } from '@/hooks/useTravel';
const { data, isLoading, isError } = useTravelItems({ type: 'accommodation' });
const accommodations = data?.data || mockAccommodations;
```

#### `/pages/travel/Transport.tsx`
```typescript
import { useTravelItems, useCreateTravelItem } from '@/hooks/useTravel';
const { data, isLoading, isError } = useTravelItems({ type: 'transport' });
const transports = data?.data || mockTransports;
```

#### `/pages/travel/ItineraryBuilder.tsx`
```typescript
import { usePatientItinerary } from '@/hooks/useTravel';
const [selectedPatientId, setSelectedPatientId] = useState('');
const { data, isLoading, isError } = usePatientItinerary(selectedPatientId);
const itinerary = data || mockItinerary;
```

### Billing Pages

#### `/pages/billing/index.tsx` - BillingOverview
```typescript
import { useInvoices, usePayments, useCommissions } from '@/hooks/useBilling';
const { data: invoicesData } = useInvoices({ limit: 5 });
const { data: paymentsData } = usePayments({ limit: 5 });
const { data: commissionsData } = useCommissions({ limit: 5 });
```

#### `/pages/billing/Invoices.tsx`
```typescript
import { useInvoices, useCreateInvoice, useSendInvoice, useMarkInvoicePaid } from '@/hooks/useBilling';
const { data, isLoading, isError } = useInvoices(filters);
const invoices = data?.data || mockInvoices;
const sendInvoice = useSendInvoice();
const markPaid = useMarkInvoicePaid();
```

#### `/pages/billing/Payments.tsx`
```typescript
import { usePayments, useRecordPayment } from '@/hooks/useBilling';
const { data, isLoading, isError } = usePayments(filters);
const payments = data?.data || mockPayments;
const recordPayment = useRecordPayment();
```

#### `/pages/billing/Commission.tsx`
```typescript
import { useCommissions, useMarkCommissionPaid } from '@/hooks/useBilling';
const { data, isLoading, isError } = useCommissions(filters);
const commissions = data?.data || mockCommissions;
const markPaid = useMarkCommissionPaid();
```

#### `/pages/billing/Reports.tsx`
```typescript
import { useRevenueReport, useCommissionReport } from '@/hooks/useBilling';
const { data: revenueData } = useRevenueReport({ startDate, endDate });
const { data: commissionData } = useCommissionReport({ startDate, endDate });
```

### Messages Pages

#### `/pages/messages/index.tsx` - MessagesOverview
```typescript
import { useMessages, useUnreadCount } from '@/hooks/useMessages';
const { data, isLoading, isError } = useMessages({ unread: true });
const { data: unreadData } = useUnreadCount();
const messages = data?.data || mockMessages;
```

#### `/pages/messages/PatientMessages.tsx`
```typescript
import { useConversation, useSendMessage } from '@/hooks/useMessages';
const [selectedPatientId, setSelectedPatientId] = useState('');
const { data, isLoading, isError } = useConversation(selectedPatientId);
const messages = data?.data || mockMessages;
const sendMessage = useSendMessage();
```

#### `/pages/messages/HospitalMessages.tsx`
```typescript
import { useConversation, useSendMessage } from '@/hooks/useMessages';
const [selectedHospitalId, setSelectedHospitalId] = useState('');
const { data, isLoading, isError } = useConversation(selectedHospitalId);
const sendMessage = useSendMessage();
```

#### `/pages/messages/Broadcast.tsx`
```typescript
import { useBroadcastMessage } from '@/hooks/useMessages';
const broadcast = useBroadcastMessage();
const handleBroadcast = async (message: any) => {
  await broadcast.mutateAsync(message);
  toast.success('Broadcast sent successfully');
};
```

### Analytics Pages

#### `/pages/analytics/PatientAnalytics.tsx`
```typescript
import { useAnalytics } from '@/hooks/useAnalytics';
const { data: demographicsData } = useAnalytics({ type: 'patient-demographics' });
const { data: sourceData } = useAnalytics({ type: 'patient-source' });
const { data: journeyData } = useAnalytics({ type: 'patient-journey' });
```

#### `/pages/analytics/HospitalPerformance.tsx`
```typescript
import { useHospitalPerformance } from '@/hooks/useHospitals';
const [selectedHospitalId, setSelectedHospitalId] = useState('');
const { data, isLoading, isError } = useHospitalPerformance(selectedHospitalId);
```

#### `/pages/analytics/RevenueAnalytics.tsx`
```typescript
import { useRevenueReport, useCommissionReport } from '@/hooks/useBilling';
const { data: revenueData } = useRevenueReport({ startDate, endDate });
const { data: commissionData } = useCommissionReport({ startDate, endDate });
```

### Settings Pages

#### `/pages/settings/index.tsx` - SettingsOverview
Usually just navigation, might not need integration.

#### `/pages/settings/AgencyProfile.tsx`
```typescript
import { useAgencySettings, useUpdateAgencySettings } from '@/hooks/useSettings';
const { data, isLoading, isError } = useAgencySettings();
const settings = data || mockSettings;
const updateSettings = useUpdateAgencySettings();
```

#### `/pages/settings/Team.tsx`
```typescript
import { useTeamMembers, useCreateTeamMember, useUpdateTeamMember, useDeleteTeamMember } from '@/hooks/useSettings';
const { data, isLoading, isError } = useTeamMembers();
const members = data?.data || mockMembers;
const createMember = useCreateTeamMember();
const deleteMember = useDeleteTeamMember();
```

#### `/pages/settings/Partnerships.tsx`
```typescript
import { usePartnerships, useCreatePartnership, useUpdatePartnership } from '@/hooks/useSettings';
const { data, isLoading, isError } = usePartnerships();
const partnerships = data?.data || mockPartnerships;
const createPartnership = useCreatePartnership();
```

#### `/pages/settings/Notifications.tsx`
```typescript
import { useAgencySettings, useUpdateAgencySettings } from '@/hooks/useSettings';
const { data, isLoading, isError } = useAgencySettings();
const notificationSettings = data?.notifications || mockNotifications;
const updateSettings = useUpdateAgencySettings();
```

## Quick Integration Checklist

For EACH file:
1. ✅ Add hook import(s)
2. ✅ Add toast import
3. ✅ Replace const mockData usage with API hook
4. ✅ Add isLoading check before return
5. ✅ Add isError check before return
6. ✅ Use `data?.data || mockData` for fallback
7. ✅ Add toast.success/error for mutations
8. ✅ Add isPending check for mutation buttons
