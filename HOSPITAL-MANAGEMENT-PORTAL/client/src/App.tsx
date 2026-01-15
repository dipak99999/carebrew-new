import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { SidebarProvider } from "@/contexts/SidebarContext";
import Index from "./pages/Index";
import PatientsPage from "./pages/PatientsPage";
import OPDPage from "./pages/OPDPage";
import IPDPage from "./pages/IPDPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import EmergencyPage from "./pages/EmergencyPage";
import LaboratoryPage from "./pages/LaboratoryPage";
import OperationTheatrePage from "./pages/OperationTheatrePage";
import RadiologyPage from "./pages/RadiologyPage";
import PharmacyPage from "./pages/PharmacyPage";
import BillingPage from "./pages/BillingPage";
import InventoryPage from "./pages/InventoryPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <QueryClientProvider client={queryClient}>
      <SidebarProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/patients" element={<PatientsPage />} />
              <Route path="/opd" element={<OPDPage />} />
              <Route path="/ipd" element={<IPDPage />} />
              <Route path="/appointments" element={<AppointmentsPage />} />
              <Route path="/emergency" element={<EmergencyPage />} />
              <Route path="/lab" element={<LaboratoryPage />} />
              <Route path="/ot" element={<OperationTheatrePage />} />
              <Route path="/radiology" element={<RadiologyPage />} />
              <Route path="/pharmacy" element={<PharmacyPage />} />
              <Route path="/billing" element={<BillingPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </SidebarProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
