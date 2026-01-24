# Frontend API Integration Status

## Summary

This document tracks the progress of integrating all frontend pages with the real backend API.

**Total Pages:** 31 remaining pages (Patient pages already completed)
**Completed:** 3 Hospital pages
**Remaining:** 28 pages

---

## Completed Integrations ✅

### Hospital Pages (3/4)

1. **PartnerHospitals** (`src/pages/hospitals/index.tsx`) ✅
   - Integrated `useHospitals` hook with filters
   - Added loading and error states
   - Connected search, country, specialty, and accreditation filters
   - Replaced mock data with API data

2. **HospitalProfile** (`src/pages/hospitals/HospitalProfile.tsx`) ✅
   - Integrated `useHospital` hook with ID parameter
   - Added loading spinner
   - Added error/not found handling
   - Replaced all mock hospital details with API data

3. **SendInquiry** (`src/pages/hospitals/SendInquiry.tsx`) ✅
   - Integrated `useSendHospitalInquiry` mutation
   - Connected to `useHospitals` and `usePatients` for dropdowns
   - Added toast notifications for success/error
   - Proper form validation and submission

---

## Remaining Integrations (By Priority)

### High Priority: Treatment Pages (4 pages)

1. **TreatmentRequests** (`src/pages/treatments/index.tsx`)
   - Hook: `useTreatments(filters)`
   - Add loading/error states
   - Connect status filter
   - Replace `mockTreatmentRequests` with `data?.data`

2. **Proposals** (`src/pages/treatments/Proposals.tsx`)
   - Hook: `useTreatments({ status: 'proposal_sent' })`
   - Mutations: `useApproveProposal()`, `useCancelTreatment()`
   - Add approval/rejection handlers with toast
   - Replace mock proposals

3. **PatientApprovals** (`src/pages/treatments/PatientApprovals.tsx`)
   - Hook: `useTreatments({ status: 'awaiting_approval' })`
   - Display approvals pending patient confirmation
   - Replace mock data

4. **Scheduling** (`src/pages/treatments/Scheduling.tsx`)
   - Hook: `useTreatments({ status: 'scheduled' })`
   - Mutation: `useUpdateTreatment()`
   - Calendar integration
   - Replace mock scheduled treatments

### Medium Priority: Billing Pages (5 pages)

1. **Billing Overview** (`src/pages/billing/index.tsx`)
   - Hooks: `useInvoices()`, `usePayments()`, `useCommissions()`
   - Calculate stats from API data
   - Replace mock billing stats

2. **Invoices** (`src/pages/billing/Invoices.tsx`)
   - Hook: `useInvoices(filters)`
   - Mutations: `useCreateInvoice()`, `useSendInvoice()`, `useMarkInvoicePaid()`
   - Add create/send/mark paid handlers
   - Replace mock invoices

3. **Payments** (`src/pages/billing/Payments.tsx`)
   - Hook: `usePayments(filters)`
   - Mutation: `useRecordPayment()`
   - Add payment recording handler
   - Replace mock payments

4. **Commission** (`src/pages/billing/Commission.tsx`)
   - Hook: `useCommissions(filters)`
   - Mutation: `useMarkCommissionPaid()`
   - Add commission management
   - Replace mock commissions

5. **Reports** (`src/pages/billing/Reports.tsx`)
   - Hooks: `useRevenueReport(params)`, `useCommissionReport(params)`
   - Add date range selector
   - Display charts with API data
   - Replace mock reports

### Medium Priority: Travel Pages (6 pages)

1. **Travel Overview** (`src/pages/travel/index.tsx`)
   - Hook: `useTravelItems()`
   - Group by type for stats
   - Replace mock travel stats

2. **Visa** (`src/pages/travel/Visa.tsx`)
   - Hook: `useTravelItems({ type: 'visa' })`
   - Mutation: `useUpdateTravelItem()`
   - Add status update handler
   - Replace mock visa applications

3. **Flights** (`src/pages/travel/Flights.tsx`)
   - Hook: `useTravelItems({ type: 'flight' })`
   - Mutations: `useUpdateTravelItem()`, `useConfirmTravelItem()`
   - Add booking confirmation
   - Replace mock flight bookings

4. **Accommodation** (`src/pages/travel/Accommodation.tsx`)
   - Hook: `useTravelItems({ type: 'accommodation' })`
   - Mutation: `useUpdateTravelItem()`
   - Add booking management
   - Replace mock accommodations

5. **Transport** (`src/pages/travel/Transport.tsx`)
   - Hook: `useTravelItems({ type: 'transport' })`
   - Mutation: `useUpdateTravelItem()`
   - Add transport arrangements
   - Replace mock transport data

6. **ItineraryBuilder** (`src/pages/travel/ItineraryBuilder.tsx`)
   - Hook: `usePatientItinerary(patientId)`
   - Mutations: `useCreateTravelItem()`, `useUpdateTravelItem()`
   - Add itinerary management
   - Replace mock itinerary

### Medium Priority: Messages Pages (4 pages)

1. **Messages Overview** (`src/pages/messages/index.tsx`)
   - Hook: `useMessages()`
   - Hook: `useUnreadCount()`
   - Display conversation list
   - Replace mock conversations

2. **PatientMessages** (`src/pages/messages/PatientMessages.tsx`)
   - Hook: `useConversation(userId, page, limit)`
   - Mutations: `useSendMessage()`, `useMarkMessageRead()`
   - Add message sending
   - Replace mock messages

3. **HospitalMessages** (`src/pages/messages/HospitalMessages.tsx`)
   - Hook: `useConversation(userId, page, limit)`
   - Mutation: `useSendMessage()`
   - Same pattern as PatientMessages
   - Replace mock messages

4. **Broadcast** (`src/pages/messages/Broadcast.tsx`)
   - Mutation: `useBroadcastMessage()`
   - Hook: `usePatients()` for recipient selection
   - Add broadcast handler
   - Replace mock broadcast history

### Low Priority: Analytics Pages (3 pages)

1. **PatientAnalytics** (`src/pages/analytics/PatientAnalytics.tsx`)
   - Hook: `usePatientAnalytics(dateRange)`
   - Display patient metrics
   - Replace mock analytics

2. **HospitalPerformance** (`src/pages/analytics/HospitalPerformance.tsx`)
   - Hook: `useHospitalPerformance(dateRange)`
   - Display hospital metrics
   - Replace mock performance data

3. **RevenueAnalytics** (`src/pages/analytics/RevenueAnalytics.tsx`)
   - Hook: `useRevenueAnalytics(dateRange)`
   - Display revenue charts
   - Replace mock revenue data

### Low Priority: Settings Pages (4 pages)

1. **AgencyProfile** (`src/pages/settings/AgencyProfile.tsx`)
   - Hook: `useAgencyProfile()`
   - Mutations: `useUpdateAgencyProfile()`, `useUploadAgencyLogo()`
   - Add profile update handlers
   - Replace mock profile data

2. **Team** (`src/pages/settings/Team.tsx`)
   - Hook: `useTeamMembers()`
   - Mutations: `useCreateTeamMember()`, `useUpdateTeamMember()`, `useDeleteTeamMember()`, `useToggleTeamMemberStatus()`
   - Add team management handlers
   - Replace mock team data

3. **Partnerships** (`src/pages/settings/Partnerships.tsx`)
   - Hook: `usePartnerships()`
   - Mutations: `useCreatePartnership()`, `useUpdatePartnership()`, `useDeletePartnership()`
   - Add partnership management
   - Replace mock partnerships

4. **Notifications** (`src/pages/settings/Notifications.tsx`)
   - Hook: `useNotificationSettings()`
   - Mutation: `useUpdateNotificationSettings()`
   - Add settings update handler
   - Replace mock notification settings

### Remaining Hospital Page

1. **CompareHospitals** (`src/pages/hospitals/CompareHospitals.tsx`)
   - Hook: `useHospitals()` or multiple `useHospital(id)` calls
   - Parse IDs from URL query params
   - Filter to selected hospitals
   - Replace mock comparison data

---

## Implementation Guidelines

### Standard Pattern for Each Page

#### 1. Import Hooks
```typescript
import { useItems, useCreateItem, useUpdateItem } from '@/hooks/useItems'
import { Loader2, AlertCircle } from 'lucide-react'
```

#### 2. Replace useState with Query
```typescript
// BEFORE
const [items, setItems] = useState(mockItems)

// AFTER
const { data, isLoading, isError } = useItems(filters)
const items = data?.data || []
```

#### 3. Add Loading State
```typescript
if (isLoading) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
}
```

#### 4. Add Error State
```typescript
if (isError) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to load data</h3>
      </CardContent>
    </Card>
  )
}
```

#### 5. Connect Mutations
```typescript
const createItem = useCreateItem()

const handleCreate = async (data) => {
  try {
    await createItem.mutateAsync(data)
    toast.success('Item created successfully')
  } catch (error) {
    toast.error('Failed to create item')
  }
}
```

#### 6. Update Button States
```typescript
<Button disabled={createItem.isPending}>
  {createItem.isPending ? 'Creating...' : 'Create'}
</Button>
```

---

## Testing Checklist

For each integrated page, verify:

- [ ] Page loads without errors
- [ ] Loading spinner appears while fetching
- [ ] Data displays correctly from API
- [ ] Error state shows on API failure
- [ ] Empty state shows when no data
- [ ] Filters update data correctly
- [ ] Search functionality works
- [ ] Forms submit to API
- [ ] Success toast appears on successful mutation
- [ ] Error toast appears on failed mutation
- [ ] Button states update during mutations
- [ ] Navigation works after successful mutations
- [ ] TypeScript has no errors
- [ ] Console has no warnings

---

## Common Issues & Solutions

### Issue: Data not displaying
**Solution:** Check that you're using `data?.data` not just `data`

### Issue: Infinite loading
**Solution:** Ensure hooks are called unconditionally at component top level

### Issue: Type errors
**Solution:** Use `any` type temporarily: `items.map((item: any) => ...)`

### Issue: Filters not working
**Solution:** Use `useMemo` for filter object to prevent unnecessary re-renders

### Issue: Mutation not triggering re-fetch
**Solution:** Hooks auto-invalidate queries on success, ensure queryKey matches

---

## Next Steps

1. Complete remaining Hospital page (CompareHospitals)
2. Integrate Treatment pages (highest priority)
3. Integrate Billing pages
4. Integrate Travel pages
5. Integrate Messages pages
6. Integrate Analytics pages
7. Integrate Settings pages
8. Full testing of all integrations
9. Fix any bugs or issues
10. Performance optimization if needed

---

## Resources

- **Integration Guide:** See `FRONTEND_API_INTEGRATION_GUIDE.md` for detailed patterns
- **Hooks Documentation:** All hooks are in `src/hooks/` directory
- **API Types:** See `src/types/api.ts` for TypeScript types
- **Example Implementations:**
  - `src/pages/patients/index.tsx` - Complete list page example
  - `src/pages/hospitals/HospitalProfile.tsx` - Complete detail page example
  - `src/pages/hospitals/SendInquiry.tsx` - Complete form page example

---

## Notes

- Keep existing UI/UX design - only change data sources
- Always add loading and error states
- Use toast notifications for all user actions
- Maintain TypeScript type safety
- Test each page after integration
- Console should be error-free

---

**Last Updated:** 2025-01-24
**Completed:** 3/31 pages
**In Progress:** Hospital pages
**Next:** Treatment pages
