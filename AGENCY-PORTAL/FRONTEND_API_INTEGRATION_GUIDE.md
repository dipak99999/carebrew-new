# Frontend API Integration Guide

## Overview
This document provides the complete integration pattern for connecting all frontend pages to the real backend API. Follow these patterns for each page type.

## Completed Integrations ✅

### Phase 1: Hospital Pages (3/4 Complete)

#### 1. PartnerHospitals (`src/pages/hospitals/index.tsx`) ✅
**Changes Made:**
- Added `useHospitals` hook with filters
- Implemented loading and error states
- Connected search and filter controls to API
- Replaced `mockHospitals` with `data?.data`

**Key Code:**
```typescript
import { useHospitals } from '@/hooks/useHospitals'

const filters = useMemo(() => {
  const apiFilters: any = {}
  if (searchQuery) apiFilters.search = searchQuery
  if (selectedCountry && selectedCountry !== 'All Countries')
    apiFilters.country = selectedCountry
  // ... more filters
  return apiFilters
}, [searchQuery, selectedCountry, selectedSpecialty, selectedAccreditation])

const { data, isLoading, isError } = useHospitals(filters)
const hospitals = data?.data || []
```

#### 2. HospitalProfile (`src/pages/hospitals/HospitalProfile.tsx`) ✅
**Changes Made:**
- Added `useHospital` hook with ID param
- Implemented loading state with spinner
- Implemented error/not found state
- Replaced mock data with `hospital = data?.data`

**Key Code:**
```typescript
import { useHospital } from '@/hooks/useHospitals'

const { id } = useParams()
const { data, isLoading, isError } = useHospital(id)
const hospital = data?.data

if (isLoading) return <LoadingSpinner />
if (isError || !hospital) return <ErrorMessage />
```

#### 3. SendInquiry (`src/pages/hospitals/SendInquiry.tsx`) ✅
**Changes Made:**
- Added `useSendHospitalInquiry`, `useHospitals`, `usePatients` hooks
- Connected form submission to mutation
- Replaced mock patients/hospitals with API data
- Added toast notifications

**Key Code:**
```typescript
import { useSendHospitalInquiry } from '@/hooks/useHospitals'
import { usePatients } from '@/hooks/usePatients'

const { data: hospitalsData } = useHospitals()
const { data: patientsData } = usePatients()
const sendInquiry = useSendHospitalInquiry()

const handleSubmit = async (e) => {
  e.preventDefault()
  try {
    await sendInquiry.mutateAsync({
      hospitalId: selectedHospital,
      patientId: selectedPatient,
      message: buildMessage()
    })
    setShowSuccess(true)
  } catch (error) {
    toast.error('Failed to send inquiry')
  }
}
```

#### 4. CompareHospitals (`src/pages/hospitals/CompareHospitals.tsx`) ⏳ PENDING
**Integration Pattern:**
```typescript
import { useHospitals } from '@/hooks/useHospitals'

const [searchParams] = useSearchParams()
const ids = searchParams.get('ids')?.split(',') || []

// Fetch all hospitals or use individual queries
const { data: hospitalsData } = useHospitals()
const hospitals = hospitalsData?.data || []

// Filter to selected IDs
const selectedHospitals = hospitals.filter(h => ids.includes(h.id))

// Or use multiple individual queries:
const hospital1 = useHospital(ids[0])
const hospital2 = useHospital(ids[1])
const hospital3 = useHospital(ids[2])
```

---

## Remaining Integrations - Implementation Patterns

### Phase 2: Treatment Pages (4 pages)

#### 1. TreatmentRequests (`src/pages/treatments/index.tsx`)
**Pattern:**
```typescript
import { useTreatments } from '@/hooks/useTreatments'

const [filters, setFilters] = useState({ page: 1, limit: 20 })
const { data, isLoading, isError } = useTreatments(filters)

const treatments = data?.data || []

// For status filter
const handleStatusChange = (status) => {
  setFilters(prev => ({ ...prev, status, page: 1 }))
}

// Loading/Error states
if (isLoading) return <LoadingSpinner />
if (isError) return <ErrorMessage />
```

#### 2. Proposals (`src/pages/treatments/Proposals.tsx`)
**Pattern:**
```typescript
import { useTreatments, useApproveProposal, useCancelTreatment } from '@/hooks/useTreatments'

// Fetch proposals (treatments with status='proposal_sent')
const { data, isLoading } = useTreatments({ status: 'proposal_sent' })
const approveProposal = useApproveProposal()
const rejectProposal = useCancelTreatment()

const handleAccept = async (treatmentId) => {
  try {
    await approveProposal.mutateAsync(treatmentId)
    toast.success('Proposal accepted')
  } catch (error) {
    toast.error('Failed to accept proposal')
  }
}

const handleReject = async (treatmentId, reason) => {
  try {
    await rejectProposal.mutateAsync({ treatmentId, reason })
    toast.success('Proposal rejected')
  } catch (error) {
    toast.error('Failed to reject proposal')
  }
}
```

#### 3. PatientApprovals (`src/pages/treatments/PatientApprovals.tsx`)
**Pattern:**
```typescript
import { useTreatments } from '@/hooks/useTreatments'

// Fetch treatments awaiting patient approval
const { data, isLoading } = useTreatments({
  status: 'awaiting_approval'
})

const approvals = data?.data || []
```

#### 4. Scheduling (`src/pages/treatments/Scheduling.tsx`)
**Pattern:**
```typescript
import { useTreatments, useUpdateTreatment } from '@/hooks/useTreatments'

// Fetch scheduled treatments
const { data, isLoading } = useTreatments({
  status: 'scheduled'
})

const updateTreatment = useUpdateTreatment()

const handleScheduleChange = async (treatmentId, scheduleData) => {
  try {
    await updateTreatment.mutateAsync({
      id: treatmentId,
      data: { schedule: scheduleData }
    })
    toast.success('Schedule updated')
  } catch (error) {
    toast.error('Failed to update schedule')
  }
}
```

---

### Phase 3: Travel & Logistics Pages (6 pages)

#### 1. Travel Overview (`src/pages/travel/index.tsx`)
**Pattern:**
```typescript
import { useTravelItems } from '@/hooks/useTravel'

const { data, isLoading } = useTravelItems()

// Group by type for stats
const visaCount = data?.data.filter(item => item.type === 'visa').length || 0
const flightsCount = data?.data.filter(item => item.type === 'flight').length || 0
const accommodationCount = data?.data.filter(item => item.type === 'accommodation').length || 0
```

#### 2. Visa (`src/pages/travel/Visa.tsx`)
**Pattern:**
```typescript
import { useTravelItems, useUpdateTravelItem } from '@/hooks/useTravel'

const { data, isLoading } = useTravelItems({ type: 'visa' })
const updateVisa = useUpdateTravelItem()

const handleStatusUpdate = async (id, status) => {
  try {
    await updateVisa.mutateAsync({
      id,
      data: { status }
    })
    toast.success('Visa status updated')
  } catch (error) {
    toast.error('Failed to update visa')
  }
}
```

#### 3. Flights (`src/pages/travel/Flights.tsx`)
**Pattern:**
```typescript
import { useTravelItems, useUpdateTravelItem, useConfirmTravelItem } from '@/hooks/useTravel'

const { data, isLoading } = useTravelItems({ type: 'flight' })
const updateFlight = useUpdateTravelItem()
const confirmFlight = useConfirmTravelItem()

const handleConfirm = async (id) => {
  try {
    await confirmFlight.mutateAsync(id)
    toast.success('Flight confirmed')
  } catch (error) {
    toast.error('Failed to confirm flight')
  }
}
```

#### 4. Accommodation (`src/pages/travel/Accommodation.tsx`)
**Pattern:**
```typescript
import { useTravelItems, useUpdateTravelItem } from '@/hooks/useTravel'

const { data, isLoading } = useTravelItems({ type: 'accommodation' })
const updateAccommodation = useUpdateTravelItem()

// Same pattern as Flights
```

#### 5. Transport (`src/pages/travel/Transport.tsx`)
**Pattern:**
```typescript
import { useTravelItems, useUpdateTravelItem } from '@/hooks/useTravel'

const { data, isLoading } = useTravelItems({ type: 'transport' })
const updateTransport = useUpdateTravelItem()

// Same pattern as Flights/Accommodation
```

#### 6. ItineraryBuilder (`src/pages/travel/ItineraryBuilder.tsx`)
**Pattern:**
```typescript
import { usePatientItinerary, useCreateTravelItem, useUpdateTravelItem } from '@/hooks/useTravel'

const { patientId } = useParams()
const { data, isLoading } = usePatientItinerary(patientId)
const createItem = useCreateTravelItem()
const updateItem = useUpdateTravelItem()

const handleAddItem = async (itemData) => {
  try {
    await createItem.mutateAsync({
      ...itemData,
      patientId
    })
    toast.success('Item added to itinerary')
  } catch (error) {
    toast.error('Failed to add item')
  }
}
```

---

### Phase 4: Billing Pages (5 pages)

#### 1. Billing Overview (`src/pages/billing/index.tsx`)
**Pattern:**
```typescript
import { useInvoices, usePayments, useCommissions } from '@/hooks/useBilling'
import { useRevenueReport } from '@/hooks/useBilling'

// Fetch stats
const { data: invoicesData } = useInvoices()
const { data: paymentsData } = usePayments()
const { data: commissionsData } = useCommissions()

const totalInvoices = invoicesData?.total || 0
const totalPaid = paymentsData?.data.reduce((sum, p) => sum + p.amount, 0) || 0
const pendingCommissions = commissionsData?.data.filter(c => c.status === 'pending').length || 0
```

#### 2. Invoices (`src/pages/billing/Invoices.tsx`)
**Pattern:**
```typescript
import { useInvoices, useCreateInvoice, useSendInvoice } from '@/hooks/useBilling'

const [filters, setFilters] = useState({})
const { data, isLoading } = useInvoices(filters)
const createInvoice = useCreateInvoice()
const sendInvoice = useSendInvoice()

const handleCreate = async (invoiceData) => {
  try {
    await createInvoice.mutateAsync(invoiceData)
    toast.success('Invoice created')
  } catch (error) {
    toast.error('Failed to create invoice')
  }
}

const handleSend = async (invoiceId) => {
  try {
    await sendInvoice.mutateAsync(invoiceId)
    toast.success('Invoice sent')
  } catch (error) {
    toast.error('Failed to send invoice')
  }
}
```

#### 3. Payments (`src/pages/billing/Payments.tsx`)
**Pattern:**
```typescript
import { usePayments, useRecordPayment } from '@/hooks/useBilling'

const { data, isLoading } = usePayments()
const recordPayment = useRecordPayment()

const handleRecord = async (paymentData) => {
  try {
    await recordPayment.mutateAsync(paymentData)
    toast.success('Payment recorded')
  } catch (error) {
    toast.error('Failed to record payment')
  }
}
```

#### 4. Commission (`src/pages/billing/Commission.tsx`)
**Pattern:**
```typescript
import { useCommissions, useMarkCommissionPaid } from '@/hooks/useBilling'

const { data, isLoading } = useCommissions()
const markPaid = useMarkCommissionPaid()

const handleMarkPaid = async (commissionId) => {
  try {
    await markPaid.mutateAsync(commissionId)
    toast.success('Commission marked as paid')
  } catch (error) {
    toast.error('Failed to update commission')
  }
}
```

#### 5. Reports (`src/pages/billing/Reports.tsx`)
**Pattern:**
```typescript
import { useRevenueReport, useCommissionReport } from '@/hooks/useBilling'

const [dateRange, setDateRange] = useState({
  startDate: '2025-01-01',
  endDate: '2025-01-31'
})

const { data: revenueData, isLoading: revenueLoading } = useRevenueReport(dateRange)
const { data: commissionData, isLoading: commissionLoading } = useCommissionReport(dateRange)

// Display charts and tables with data
```

---

### Phase 5: Messages Pages (4 pages)

#### 1. Messages Overview (`src/pages/messages/index.tsx`)
**Pattern:**
```typescript
import { useMessages, useUnreadCount } from '@/hooks/useMessages'

const { data, isLoading } = useMessages()
const { data: unreadData } = useUnreadCount()

const conversations = data?.data || []
const unreadCount = unreadData?.count || 0
```

#### 2. Patient Messages (`src/pages/messages/PatientMessages.tsx`)
**Pattern:**
```typescript
import { useConversation, useSendMessage, useMarkMessageRead } from '@/hooks/useMessages'

const { id } = useParams()
const [page, setPage] = useState(1)

const { data, isLoading } = useConversation(id, page, 50)
const sendMessage = useSendMessage()
const markRead = useMarkMessageRead()

const handleSend = async (messageText) => {
  try {
    await sendMessage.mutateAsync({
      recipientId: id,
      content: messageText
    })
  } catch (error) {
    toast.error('Failed to send message')
  }
}
```

#### 3. Hospital Messages (`src/pages/messages/HospitalMessages.tsx`)
**Pattern:**
```typescript
// Same as PatientMessages but with hospital context
import { useConversation, useSendMessage } from '@/hooks/useMessages'

const { id } = useParams()
const { data, isLoading } = useConversation(id)
const sendMessage = useSendMessage()

// Same handleSend logic
```

#### 4. Broadcast (`src/pages/messages/Broadcast.tsx`)
**Pattern:**
```typescript
import { useBroadcastMessage } from '@/hooks/useMessages'
import { usePatients } from '@/hooks/usePatients'

const broadcastMessage = useBroadcastMessage()
const { data: patientsData } = usePatients()

const handleBroadcast = async (messageData) => {
  try {
    await broadcastMessage.mutateAsync({
      recipientIds: messageData.recipients,
      subject: messageData.subject,
      content: messageData.content
    })
    toast.success('Broadcast sent successfully')
  } catch (error) {
    toast.error('Failed to send broadcast')
  }
}
```

---

### Phase 6: Analytics Pages (3 pages)

#### 1. Patient Analytics (`src/pages/analytics/PatientAnalytics.tsx`)
**Pattern:**
```typescript
import { usePatientAnalytics } from '@/hooks/useAnalytics'

const [dateRange, setDateRange] = useState({
  startDate: '2025-01-01',
  endDate: '2025-01-31'
})

const { data, isLoading } = usePatientAnalytics(dateRange)

// Display charts with data.newPatients, data.activePatients, etc.
```

#### 2. Hospital Performance (`src/pages/analytics/HospitalPerformance.tsx`)
**Pattern:**
```typescript
import { useHospitalPerformance } from '@/hooks/useAnalytics'

const [dateRange, setDateRange] = useState({
  startDate: '2025-01-01',
  endDate: '2025-01-31'
})

const { data, isLoading } = useHospitalPerformance(dateRange)

// Display performance metrics
```

#### 3. Revenue Analytics (`src/pages/analytics/RevenueAnalytics.tsx`)
**Pattern:**
```typescript
import { useRevenueAnalytics } from '@/hooks/useAnalytics'

const [dateRange, setDateRange] = useState({
  startDate: '2025-01-01',
  endDate: '2025-01-31'
})

const { data, isLoading } = useRevenueAnalytics(dateRange)

// Display revenue charts and metrics
```

---

### Phase 7: Settings Pages (4 pages)

#### 1. Agency Profile (`src/pages/settings/AgencyProfile.tsx`)
**Pattern:**
```typescript
import { useAgencyProfile, useUpdateAgencyProfile, useUploadAgencyLogo } from '@/hooks/useSettings'

const { data, isLoading } = useAgencyProfile()
const updateProfile = useUpdateAgencyProfile()
const uploadLogo = useUploadAgencyLogo()

const handleSubmit = async (formData) => {
  try {
    await updateProfile.mutateAsync(formData)
    toast.success('Profile updated')
  } catch (error) {
    toast.error('Failed to update profile')
  }
}

const handleLogoUpload = async (file) => {
  try {
    await uploadLogo.mutateAsync(file)
    toast.success('Logo uploaded')
  } catch (error) {
    toast.error('Failed to upload logo')
  }
}
```

#### 2. Team (`src/pages/settings/Team.tsx`)
**Pattern:**
```typescript
import {
  useTeamMembers,
  useCreateTeamMember,
  useUpdateTeamMember,
  useDeleteTeamMember,
  useToggleTeamMemberStatus
} from '@/hooks/useSettings'

const { data, isLoading } = useTeamMembers()
const createMember = useCreateTeamMember()
const updateMember = useUpdateTeamMember()
const deleteMember = useDeleteTeamMember()
const toggleStatus = useToggleTeamMemberStatus()

const handleCreate = async (memberData) => {
  try {
    await createMember.mutateAsync(memberData)
    toast.success('Team member added')
  } catch (error) {
    toast.error('Failed to add team member')
  }
}

const handleToggleStatus = async (memberId) => {
  try {
    await toggleStatus.mutateAsync(memberId)
    toast.success('Status updated')
  } catch (error) {
    toast.error('Failed to update status')
  }
}
```

#### 3. Partnerships (`src/pages/settings/Partnerships.tsx`)
**Pattern:**
```typescript
import {
  usePartnerships,
  useCreatePartnership,
  useUpdatePartnership,
  useDeletePartnership
} from '@/hooks/useSettings'

const { data, isLoading } = usePartnerships()
const createPartnership = useCreatePartnership()
const updatePartnership = useUpdatePartnership()
const deletePartnership = useDeletePartnership()

// Same create/update/delete patterns as Team
```

#### 4. Notifications (`src/pages/settings/Notifications.tsx`)
**Pattern:**
```typescript
import { useNotificationSettings, useUpdateNotificationSettings } from '@/hooks/useSettings'

const { data, isLoading } = useNotificationSettings()
const updateSettings = useUpdateNotificationSettings()

const handleSubmit = async (settingsData) => {
  try {
    await updateSettings.mutateAsync(settingsData)
    toast.success('Notification settings updated')
  } catch (error) {
    toast.error('Failed to update settings')
  }
}
```

---

## Common Patterns Reference

### Loading State Pattern
```typescript
if (isLoading) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}
```

### Error State Pattern
```typescript
if (isError) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to load data</h3>
        <p className="text-muted-foreground text-center mb-4">
          There was an error loading the data. Please try again.
        </p>
      </CardContent>
    </Card>
  )
}
```

### Empty State Pattern
```typescript
if (!isLoading && !isError && items.length === 0) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <Icon className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No items found</h3>
        <p className="text-muted-foreground text-center mb-4">
          No items match your current filters.
        </p>
        <Button variant="outline" onClick={clearFilters}>
          Clear Filters
        </Button>
      </CardContent>
    </Card>
  )
}
```

### Form Submission Pattern
```typescript
const mutation = useCreateItem()

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  try {
    await mutation.mutateAsync(formData)
    toast.success('Item created successfully')
    navigate('/items')
  } catch (error) {
    toast.error('Failed to create item')
  }
}

return (
  <form onSubmit={handleSubmit}>
    {/* form fields */}
    <Button type="submit" disabled={mutation.isPending}>
      {mutation.isPending ? 'Creating...' : 'Create'}
    </Button>
  </form>
)
```

### Filter Pattern
```typescript
const [filters, setFilters] = useState({
  page: 1,
  limit: 20,
  search: '',
  status: 'all'
})

const { data, isLoading } = useItems(filters)

const handleSearchChange = (value: string) => {
  setFilters(prev => ({ ...prev, search: value, page: 1 }))
}

const handleStatusChange = (status: string) => {
  setFilters(prev => ({ ...prev, status, page: 1 }))
}
```

---

## Implementation Checklist

### For Each Page:

- [ ] Import appropriate hooks from `@/hooks`
- [ ] Replace useState with query hooks for data fetching
- [ ] Add loading state with Loader2 spinner
- [ ] Add error state with AlertCircle
- [ ] Replace mock data arrays with `data?.data`
- [ ] Connect forms to mutation hooks
- [ ] Add toast notifications (success/error)
- [ ] Update button disabled states with `mutation.isPending`
- [ ] Connect filters to query parameters
- [ ] Handle navigation after successful mutations
- [ ] Keep existing UI/UX design intact
- [ ] Maintain TypeScript types

---

## Notes

1. **Don't change UI/styling** - Only replace data sources
2. **Always show loading/error states** - Better UX
3. **Use toast notifications** - For all mutations
4. **Keep TypeScript types** - Type safety is important
5. **Test each integration** - Verify API calls work
6. **Check console** - For any errors during integration

---

## Quick Reference: Available Hooks

### Hospitals
- `useHospitals(filters?)` - List hospitals
- `useHospital(id)` - Get single hospital
- `useHospitalPerformance(id)` - Get performance metrics
- `useCreateHospital()` - Create hospital
- `useUpdateHospital()` - Update hospital
- `useDeleteHospital()` - Delete hospital
- `useSendHospitalInquiry()` - Send inquiry

### Treatments
- `useTreatments(filters?)` - List treatments
- `useTreatment(id)` - Get single treatment
- `useCreateTreatment()` - Create treatment
- `useUpdateTreatment()` - Update treatment
- `useDeleteTreatment()` - Delete treatment
- `useSendProposal()` - Send proposal
- `useApproveProposal()` - Approve proposal
- `useCancelTreatment()` - Cancel treatment

### Travel
- `useTravelItems(filters?)` - List travel items
- `useTravelItem(id)` - Get single item
- `usePatientItinerary(patientId)` - Get patient itinerary
- `useCreateTravelItem()` - Create item
- `useUpdateTravelItem()` - Update item
- `useDeleteTravelItem()` - Delete item
- `useConfirmTravelItem()` - Confirm item
- `useCancelTravelItem()` - Cancel item

### Billing
- `useInvoices(filters?)` - List invoices
- `useInvoice(id)` - Get single invoice
- `usePayments(filters?)` - List payments
- `usePayment(id)` - Get single payment
- `useCommissions(filters?)` - List commissions
- `useCommission(id)` - Get single commission
- `useRevenueReport(params)` - Get revenue report
- `useCommissionReport(params)` - Get commission report
- `useCreateInvoice()` - Create invoice
- `useUpdateInvoice()` - Update invoice
- `useDeleteInvoice()` - Delete invoice
- `useSendInvoice()` - Send invoice
- `useMarkInvoicePaid()` - Mark invoice as paid
- `useRecordPayment()` - Record payment
- `useMarkCommissionPaid()` - Mark commission as paid

### Messages
- `useMessages(filters?)` - List messages
- `useMessage(id)` - Get single message
- `useConversation(userId, page?, limit?)` - Get conversation
- `useUnreadCount()` - Get unread count
- `useSendMessage()` - Send message
- `useBroadcastMessage()` - Send broadcast
- `useMarkMessageRead()` - Mark as read
- `useDeleteMessage()` - Delete message

### Analytics
- `useDashboardStats()` - Dashboard stats
- `usePatientAnalytics(params?)` - Patient analytics
- `useHospitalPerformance(params?)` - Hospital performance
- `useRevenueAnalytics(params?)` - Revenue analytics
- `useTreatmentAnalytics(params?)` - Treatment analytics
- `useCountryDistribution()` - Country distribution
- `useTreatmentTypeDistribution()` - Treatment type distribution

### Settings
- `useAgencyProfile()` - Get agency profile
- `useTeamMembers()` - List team members
- `useTeamMember(id)` - Get single member
- `useNotificationSettings()` - Get notification settings
- `usePartnerships()` - List partnerships
- `useUpdateAgencyProfile()` - Update profile
- `useUploadAgencyLogo()` - Upload logo
- `useCreateTeamMember()` - Create member
- `useUpdateTeamMember()` - Update member
- `useDeleteTeamMember()` - Delete member
- `useToggleTeamMemberStatus()` - Toggle status
- `useUpdateNotificationSettings()` - Update notifications
- `useCreatePartnership()` - Create partnership
- `useUpdatePartnership()` - Update partnership
- `useDeletePartnership()` - Delete partnership

---

## Example: Complete Page Integration

Here's a complete example showing before/after for a typical list page:

### BEFORE (Mock Data):
```typescript
import { useState } from 'react'

const mockItems = [/* mock data */]

export default function ItemsPage() {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredItems = mockItems.filter(item =>
    item.name.includes(searchQuery)
  )

  return (
    <div>
      <input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {filteredItems.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  )
}
```

### AFTER (API Integration):
```typescript
import { useState, useMemo } from 'react'
import { useItems } from '@/hooks/useItems'
import { Loader2, AlertCircle } from 'lucide-react'

export default function ItemsPage() {
  const [searchQuery, setSearchQuery] = useState('')

  const filters = useMemo(() => ({
    search: searchQuery || undefined
  }), [searchQuery])

  const { data, isLoading, isError } = useItems(filters)
  const items = data?.data || []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
        <p>Failed to load items</p>
      </div>
    )
  }

  return (
    <div>
      <input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {items.map((item: any) => (
        <div key={item.id}>{item.name}</div>
      ))}
      {items.length === 0 && <p>No items found</p>}
    </div>
  )
}
```

---

## Final Notes

This guide provides comprehensive patterns for all remaining pages. Follow these patterns consistently for:

✅ Consistent API integration across all pages
✅ Proper error handling and loading states
✅ Better user experience with real-time data
✅ Type-safe implementation
✅ Easy maintenance and debugging

For any questions or issues during integration, refer to the completed examples in:
- `src/pages/hospitals/index.tsx`
- `src/pages/hospitals/HospitalProfile.tsx`
- `src/pages/hospitals/SendInquiry.tsx`
- `src/pages/patients/index.tsx`
