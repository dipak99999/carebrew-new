# Detailed Integration Guide - Exact Code Changes

This document contains the EXACT code changes needed for each remaining page.

## ✅ COMPLETED (6 pages)
1. ✅ CompareHospitals
2. ✅ TreatmentRequests (index.tsx)
3. ✅ Proposals
4. ✅ PatientApprovals
5. ✅ Scheduling
6. ✅ TravelOverview (index.tsx)

## REMAINING TO INTEGRATE (22 pages)

---

## TRAVEL PAGES (5 remaining)

### 1. /pages/travel/Visa.tsx

**Step 1:** Add imports after existing imports:
```typescript
import { useTravelItems, useUpdateTravelItem, useCreateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';
```

**Step 2:** In component, after existing state declarations, add:
```typescript
// Fetch visa data from API
const { data: visaData, isLoading, isError } = useTravelItems({ type: 'visa' });
const visas = visaData?.data || mockVisas; // Keep mock as fallback
const updateVisa = useUpdateTravelItem();
const createVisa = useCreateTravelItem();
```

**Step 3:** Add before return statement:
```typescript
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
      <p className="text-red-500">Failed to load visa applications</p>
    </div>
  );
}
```

**Step 4:** Replace all references to `mockVisas` with `visas`

**Step 5:** Update mutation handlers to add toast:
```typescript
const handleUpdate = async (id: string, data: any) => {
  try {
    await updateVisa.mutateAsync({ id, data });
    toast.success('Visa updated successfully');
  } catch (error) {
    toast.error('Failed to update visa');
  }
};
```

---

### 2. /pages/travel/Flights.tsx

**Step 1:** Add imports:
```typescript
import { useTravelItems, useCreateTravelItem, useUpdateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data: flightsData, isLoading, isError } = useTravelItems({ type: 'flight' });
const flights = flightsData?.data || mockFlights;
const createFlight = useCreateTravelItem();
const updateFlight = useUpdateTravelItem();
```

**Step 3:** Add loading/error states before return
**Step 4:** Replace `mockFlights` with `flights`
**Step 5:** Add toast to mutations

---

### 3. /pages/travel/Accommodation.tsx

**Step 1:** Add imports:
```typescript
import { useTravelItems, useCreateTravelItem, useUpdateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data: accommodationsData, isLoading, isError } = useTravelItems({ type: 'accommodation' });
const accommodations = accommodationsData?.data || mockAccommodations;
const createAccommodation = useCreateTravelItem();
```

**Step 3:** Add loading/error states
**Step 4:** Replace mock data references
**Step 5:** Add toast to mutations

---

### 4. /pages/travel/Transport.tsx

**Step 1:** Add imports:
```typescript
import { useTravelItems, useCreateTravelItem, useUpdateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data: transportsData, isLoading, isError } = useTravelItems({ type: 'transport' });
const transports = transportsData?.data || mockTransports;
const createTransport = useCreateTravelItem();
```

**Step 3:** Add loading/error states
**Step 4:** Replace mock data
**Step 5:** Add toast

---

### 5. /pages/travel/ItineraryBuilder.tsx

**Step 1:** Add imports:
```typescript
import { usePatientItinerary, useUpdateTravelItem } from '@/hooks/useTravel';
import { usePatients } from '@/hooks/usePatients';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [selectedPatientId, setSelectedPatientId] = useState('');
const { data: patientsData } = usePatients();
const { data: itineraryData, isLoading, isError } = usePatientItinerary(selectedPatientId);
const itinerary = itineraryData || mockItinerary;
```

**Step 3:** Add loading/error states
**Step 4:** Replace mock data
**Step 5:** Add toast

---

## BILLING PAGES (5 pages)

### 6. /pages/billing/index.tsx - BillingOverview

**Step 1:** Add imports:
```typescript
import { useInvoices, usePayments, useCommissions } from '@/hooks/useBilling';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data: invoicesData, isLoading: invoicesLoading } = useInvoices({ limit: 10, status: 'pending' });
const { data: paymentsData, isLoading: paymentsLoading } = usePayments({ limit: 10 });
const { data: commissionsData, isLoading: commissionsLoading } = useCommissions({ limit: 10 });

const invoices = invoicesData?.data || mockInvoices;
const payments = paymentsData?.data || mockPayments;
const commissions = commissionsData?.data || mockCommissions;

const isLoading = invoicesLoading || paymentsLoading || commissionsLoading;
```

**Step 3:** Add loading state
**Step 4:** Replace all mock references

---

### 7. /pages/billing/Invoices.tsx

**Step 1:** Add imports:
```typescript
import { useInvoices, useCreateInvoice, useSendInvoice, useMarkInvoicePaid, useDeleteInvoice } from '@/hooks/useBilling';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [filters, setFilters] = useState({ status: 'all' });
const { data, isLoading, isError } = useInvoices(filters);
const invoices = data?.data || mockInvoices;

const createInvoice = useCreateInvoice();
const sendInvoice = useSendInvoice();
const markPaid = useMarkInvoicePaid();
const deleteInvoice = useDeleteInvoice();
```

**Step 3:** Add loading/error states
**Step 4:** Update mutation handlers:
```typescript
const handleSend = async (id: string) => {
  try {
    await sendInvoice.mutateAsync(id);
    toast.success('Invoice sent successfully');
  } catch (error) {
    toast.error('Failed to send invoice');
  }
};

const handleMarkPaid = async (id: string) => {
  try {
    await markPaid.mutateAsync(id);
    toast.success('Invoice marked as paid');
  } catch (error) {
    toast.error('Failed to mark invoice as paid');
  }
};
```

---

### 8. /pages/billing/Payments.tsx

**Step 1:** Add imports:
```typescript
import { usePayments, useRecordPayment } from '@/hooks/useBilling';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [filters, setFilters] = useState({});
const { data, isLoading, isError } = usePayments(filters);
const payments = data?.data || mockPayments;
const recordPayment = useRecordPayment();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutation handler:
```typescript
const handleRecordPayment = async (paymentData: any) => {
  try {
    await recordPayment.mutateAsync(paymentData);
    toast.success('Payment recorded successfully');
  } catch (error) {
    toast.error('Failed to record payment');
  }
};
```

---

### 9. /pages/billing/Commission.tsx

**Step 1:** Add imports:
```typescript
import { useCommissions, useMarkCommissionPaid } from '@/hooks/useBilling';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data, isLoading, isError } = useCommissions({});
const commissions = data?.data || mockCommissions;
const markPaid = useMarkCommissionPaid();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutation:
```typescript
const handleMarkPaid = async (id: string) => {
  try {
    await markPaid.mutateAsync(id);
    toast.success('Commission marked as paid');
  } catch (error) {
    toast.error('Failed to mark commission as paid');
  }
};
```

---

### 10. /pages/billing/Reports.tsx

**Step 1:** Add imports:
```typescript
import { useRevenueReport, useCommissionReport } from '@/hooks/useBilling';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [dateRange, setDateRange] = useState({
  startDate: '2025-01-01',
  endDate: '2025-12-31'
});

const { data: revenueData, isLoading: revenueLoading } = useRevenueReport(dateRange);
const { data: commissionData, isLoading: commissionLoading } = useCommissionReport(dateRange);

const revenueReport = revenueData || mockRevenueData;
const commissionReport = commissionData || mockCommissionData;
const isLoading = revenueLoading || commissionLoading;
```

**Step 3:** Add loading state

---

## MESSAGES PAGES (4 pages)

### 11. /pages/messages/index.tsx - MessagesOverview

**Step 1:** Add imports:
```typescript
import { useMessages, useUnreadCount } from '@/hooks/useMessages';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data, isLoading, isError } = useMessages({ unread: true, limit: 20 });
const { data: unreadCountData } = useUnreadCount();
const messages = data?.data || mockMessages;
const unreadCount = unreadCountData?.count || 0;
```

**Step 3:** Add loading/error states

---

### 12. /pages/messages/PatientMessages.tsx

**Step 1:** Add imports:
```typescript
import { useConversation, useSendMessage, useMarkMessageRead } from '@/hooks/useMessages';
import { usePatients } from '@/hooks/usePatients';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [selectedPatientId, setSelectedPatientId] = useState('');
const { data: patientsData } = usePatients();
const { data: messagesData, isLoading, isError } = useConversation(selectedPatientId);
const messages = messagesData?.data || mockMessages;
const sendMessage = useSendMessage();
const markRead = useMarkMessageRead();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutation:
```typescript
const handleSendMessage = async (messageData: any) => {
  try {
    await sendMessage.mutateAsync(messageData);
    toast.success('Message sent');
  } catch (error) {
    toast.error('Failed to send message');
  }
};
```

---

### 13. /pages/messages/HospitalMessages.tsx

**Step 1:** Add imports:
```typescript
import { useConversation, useSendMessage } from '@/hooks/useMessages';
import { useHospitals } from '@/hooks/useHospitals';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [selectedHospitalId, setSelectedHospitalId] = useState('');
const { data: hospitalsData } = useHospitals();
const { data: messagesData, isLoading, isError } = useConversation(selectedHospitalId);
const messages = messagesData?.data || mockMessages;
const sendMessage = useSendMessage();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutation handlers

---

### 14. /pages/messages/Broadcast.tsx

**Step 1:** Add imports:
```typescript
import { useBroadcastMessage } from '@/hooks/useMessages';
import { usePatients } from '@/hooks/usePatients';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data: patientsData } = usePatients();
const broadcast = useBroadcastMessage();
```

**Step 3:** Add mutation:
```typescript
const handleBroadcast = async (broadcastData: any) => {
  try {
    await broadcast.mutateAsync(broadcastData);
    toast.success('Broadcast sent successfully');
  } catch (error) {
    toast.error('Failed to send broadcast');
  }
};
```

**Step 4:** Update button:
```typescript
<Button disabled={broadcast.isPending} onClick={handleBroadcast}>
  {broadcast.isPending ? 'Sending...' : 'Send Broadcast'}
</Button>
```

---

## ANALYTICS PAGES (3 pages)

### 15. /pages/analytics/PatientAnalytics.tsx

**Step 1:** Add imports:
```typescript
import { useAnalytics } from '@/hooks/useAnalytics';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [dateRange] = useState({ startDate: '2025-01-01', endDate: '2025-12-31' });

const { data: demographicsData, isLoading: demoLoading } = useAnalytics({
  type: 'patient-demographics',
  ...dateRange
});

const { data: sourceData, isLoading: sourceLoading } = useAnalytics({
  type: 'patient-source',
  ...dateRange
});

const { data: journeyData, isLoading: journeyLoading } = useAnalytics({
  type: 'patient-journey',
  ...dateRange
});

const demographics = demographicsData || mockDemographics;
const sources = sourceData || mockSources;
const journey = journeyData || mockJourney;
const isLoading = demoLoading || sourceLoading || journeyLoading;
```

**Step 3:** Add loading state

---

### 16. /pages/analytics/HospitalPerformance.tsx

**Step 1:** Add imports:
```typescript
import { useHospitals, useHospitalPerformance } from '@/hooks/useHospitals';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [selectedHospitalId, setSelectedHospitalId] = useState('');
const { data: hospitalsData } = useHospitals();
const { data: performanceData, isLoading, isError } = useHospitalPerformance(selectedHospitalId);
const performance = performanceData || mockPerformance;
```

**Step 3:** Add loading/error states

---

### 17. /pages/analytics/RevenueAnalytics.tsx

**Step 1:** Add imports:
```typescript
import { useRevenueReport, useCommissionReport } from '@/hooks/useBilling';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const [dateRange] = useState({ startDate: '2025-01-01', endDate: '2025-12-31' });

const { data: revenueData, isLoading: revenueLoading } = useRevenueReport(dateRange);
const { data: commissionData, isLoading: commissionLoading } = useCommissionReport(dateRange);

const revenue = revenueData || mockRevenue;
const commissions = commissionData || mockCommissions;
const isLoading = revenueLoading || commissionLoading;
```

**Step 3:** Add loading state

---

## SETTINGS PAGES (5 pages)

### 18. /pages/settings/index.tsx - SettingsOverview

This is likely just navigation. Check the file - if it's just links/navigation, no integration needed.

---

### 19. /pages/settings/AgencyProfile.tsx

**Step 1:** Add imports:
```typescript
import { useAgencySettings, useUpdateAgencySettings } from '@/hooks/useSettings';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data, isLoading, isError } = useAgencySettings();
const settings = data || mockSettings;
const updateSettings = useUpdateAgencySettings();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutation:
```typescript
const handleSubmit = async (formData: any) => {
  try {
    await updateSettings.mutateAsync(formData);
    toast.success('Profile updated successfully');
  } catch (error) {
    toast.error('Failed to update profile');
  }
};
```

**Step 5:** Update button:
```typescript
<Button disabled={updateSettings.isPending}>
  {updateSettings.isPending ? 'Saving...' : 'Save Changes'}
</Button>
```

---

### 20. /pages/settings/Team.tsx

**Step 1:** Add imports:
```typescript
import { useTeamMembers, useCreateTeamMember, useUpdateTeamMember, useDeleteTeamMember } from '@/hooks/useSettings';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data, isLoading, isError } = useTeamMembers();
const members = data?.data || mockMembers;
const createMember = useCreateTeamMember();
const updateMember = useUpdateTeamMember();
const deleteMember = useDeleteTeamMember();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutations:
```typescript
const handleCreate = async (memberData: any) => {
  try {
    await createMember.mutateAsync(memberData);
    toast.success('Team member added');
  } catch (error) {
    toast.error('Failed to add member');
  }
};

const handleDelete = async (id: string) => {
  try {
    await deleteMember.mutateAsync(id);
    toast.success('Team member removed');
  } catch (error) {
    toast.error('Failed to remove member');
  }
};
```

---

### 21. /pages/settings/Partnerships.tsx

**Step 1:** Add imports:
```typescript
import { usePartnerships, useCreatePartnership, useUpdatePartnership } from '@/hooks/useSettings';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data, isLoading, isError } = usePartnerships();
const partnerships = data?.data || mockPartnerships;
const createPartnership = useCreatePartnership();
const updatePartnership = useUpdatePartnership();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutations with toast

---

### 22. /pages/settings/Notifications.tsx

**Step 1:** Add imports:
```typescript
import { useAgencySettings, useUpdateAgencySettings } from '@/hooks/useSettings';
import { toast } from 'sonner';
```

**Step 2:** Add data fetching:
```typescript
const { data, isLoading, isError } = useAgencySettings();
const notificationSettings = data?.notifications || mockNotifications;
const updateSettings = useUpdateAgencySettings();
```

**Step 3:** Add loading/error states
**Step 4:** Add mutation:
```typescript
const handleUpdateNotifications = async (notifData: any) => {
  try {
    await updateSettings.mutateAsync({ notifications: notifData });
    toast.success('Notification settings updated');
  } catch (error) {
    toast.error('Failed to update settings');
  }
};
```

---

## Summary

**Total Pages to Integrate:** 22
- Travel: 5 pages
- Billing: 5 pages
- Messages: 4 pages
- Analytics: 3 pages
- Settings: 5 pages (1 might be nav-only)

## Standard Pattern for ALL Pages:

1. Import hooks + toast
2. Fetch data with hook
3. Add isLoading/isError checks
4. Use `data?.data || mockData`
5. Add toast to all mutations
6. Add isPending to mutation buttons

## Files Already Completed (6):
1. ✅ CompareHospitals
2. ✅ TreatmentRequests
3. ✅ Proposals
4. ✅ PatientApprovals
5. ✅ Scheduling
6. ✅ TravelOverview

**Next:** Apply these exact changes to all 22 remaining files.
