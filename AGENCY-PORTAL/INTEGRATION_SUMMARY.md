# Backend API Integration Summary

## Completed Integrations

### Hospital Pages (1/1 - 100%)
✅ **CompareHospitals** - Integrated with `useHospitals` hook, added loading/error states

### Treatment Pages (4/4 - 100%)
✅ **TreatmentRequests** (index.tsx) - Integrated with `useTreatments` hook
✅ **Proposals** - Integrated with `useTreatments` hook with filter
✅ **PatientApprovals** - Integrated with `useTreatments` hook
✅ **Scheduling** - Integrated with `useTreatments` hook with scheduled filter

## Remaining Pages to Integrate (22 pages)

### Travel Pages (6 pages)
These pages need integration with `useTravelItems`, `useCreateTravelItem`, `useUpdateTravelItem` hooks:

**Files to Update:**
1. `/pages/travel/index.tsx` - TravelOverview
2. `/pages/travel/Visa.tsx`
3. `/pages/travel/Flights.tsx`
4. `/pages/travel/Accommodation.tsx`
5. `/pages/travel/Transport.tsx`
6. `/pages/travel/ItineraryBuilder.tsx`

**Integration Pattern:**
```typescript
// Add imports
import { useTravelItems, useCreateTravelItem, useUpdateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';

// In component
const { data, isLoading, isError } = useTravelItems({ type: 'visa' }); // or 'flight', 'accommodation', etc.
const createItem = useCreateTravelItem();

// Add loading/error states
if (isLoading) return <LoadingSpinner />;
if (isError) return <ErrorMessage />;

// Use real data with mock fallback
const items = data?.data || mockData;

// Add toast for mutations
const handleCreate = async (formData) => {
  try {
    await createItem.mutateAsync(formData);
    toast.success('Created successfully');
  } catch (error) {
    toast.error('Failed to create');
  }
};
```

### Billing Pages (5 pages)
These pages need integration with billing hooks:

**Files to Update:**
1. `/pages/billing/index.tsx` - BillingOverview
2. `/pages/billing/Invoices.tsx` - Use `useInvoices`, `useCreateInvoice`, `useSendInvoice`
3. `/pages/billing/Payments.tsx` - Use `usePayments`, `useRecordPayment`
4. `/pages/billing/Commission.tsx` - Use `useCommissions`, `useMarkCommissionPaid`
5. `/pages/billing/Reports.tsx` - Use `useRevenueReport`, `useCommissionReport`

**Integration Pattern:**
```typescript
import { useInvoices, useCreateInvoice } from '@/hooks/useBilling';
import { toast } from 'sonner';

const { data, isLoading, isError } = useInvoices({ status: 'pending' });
const createInvoice = useCreateInvoice();
```

### Messages Pages (4 pages)
These pages need integration with message hooks:

**Files to Update:**
1. `/pages/messages/index.tsx` - MessagesOverview
2. `/pages/messages/PatientMessages.tsx` - Use `useConversation`, `useSendMessage`
3. `/pages/messages/HospitalMessages.tsx` - Use `useConversation`, `useSendMessage`
4. `/pages/messages/Broadcast.tsx` - Use `useBroadcastMessage`

**Integration Pattern:**
```typescript
import { useMessages, useSendMessage, useConversation } from '@/hooks/useMessages';
import { toast } from 'sonner';

const { data, isLoading, isError } = useMessages({ unread: true });
const sendMessage = useSendMessage();
```

### Analytics Pages (3 pages)
These pages need integration with analytics hooks:

**Files to Update:**
1. `/pages/analytics/PatientAnalytics.tsx` - Use analytics hooks
2. `/pages/analytics/HospitalPerformance.tsx` - Use `useHospitalPerformance`
3. `/pages/analytics/RevenueAnalytics.tsx` - Use revenue/commission report hooks

**Integration Pattern:**
```typescript
import { useAnalytics } from '@/hooks/useAnalytics';
import { toast } from 'sonner';

const { data, isLoading, isError } = useAnalytics({
  type: 'patient-demographics',
  startDate: '2025-01-01',
  endDate: '2025-12-31'
});
```

### Settings Pages (5 pages)
These pages need integration with settings hooks:

**Files to Update:**
1. `/pages/settings/index.tsx` - SettingsOverview (might just be navigation)
2. `/pages/settings/AgencyProfile.tsx` - Use `useAgencySettings`, `useUpdateAgencySettings`
3. `/pages/settings/Team.tsx` - Use `useTeamMembers`, `useCreateTeamMember`, etc.
4. `/pages/settings/Partnerships.tsx` - Use `usePartnerships`, `useCreatePartnership`
5. `/pages/settings/Notifications.tsx` - Use notification settings hooks

**Integration Pattern:**
```typescript
import { useAgencySettings, useUpdateAgencySettings } from '@/hooks/useSettings';
import { toast } from 'sonner';

const { data, isLoading, isError } = useAgencySettings();
const updateSettings = useUpdateAgencySettings();
```

## Standard Integration Checklist for Each Page

- [ ] Add hook imports at top
- [ ] Add `toast` import from 'sonner'
- [ ] Replace mock data with API hook call
- [ ] Add `isLoading` state with spinner
- [ ] Add `isError` state with error message
- [ ] Use `data?.data || mockData` for fallback
- [ ] Add toast.success() for successful mutations
- [ ] Add toast.error() for failed mutations
- [ ] Update button disabled states with `mutation.isPending`
- [ ] Keep existing UI/styling unchanged

## Notes

- All hooks are already created in `/src/hooks/`
- Mock data should be kept as fallback for features not yet in API
- Loading state: Use centered spinner with border-b-2 border-primary
- Error state: Show red error message with option to retry
- Toast notifications required for all create/update/delete operations
- TypeScript types may need `any` for interim until API types are finalized
