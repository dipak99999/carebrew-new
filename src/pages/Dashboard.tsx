import { Users, Calendar, BedDouble, DollarSign, Shield, Award, CheckCircle, Stethoscope } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { BedOccupancy } from "@/components/dashboard/BedOccupancy";
import { RecentPatients } from "@/components/dashboard/RecentPatients";
import { AppointmentsToday } from "@/components/dashboard/AppointmentsToday";
import { DepartmentMetrics } from "@/components/dashboard/DepartmentMetrics";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { CriticalAlerts } from "@/components/dashboard/CriticalAlerts";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { StaffOnDuty } from "@/components/dashboard/StaffOnDuty";

export default function Dashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header with Trust Badges */}
      <div className="flex items-start justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-success/10 border border-success/20 text-success text-sm font-medium mb-3">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            Trusted by 500+ Healthcare Providers
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight text-primary leading-tight">
            Good morning, Dr. Chen
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening at CareBrew+ Hospital today
          </p>
        </div>
        
        {/* Verified Badge */}
        <div className="verified-badge">
          <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-success" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Verified Provider</p>
            <p className="text-xs text-muted-foreground">HIPAA Compliant</p>
          </div>
        </div>
      </div>

      {/* Stats Grid - 5 cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Active Patients"
          value="2,847"
          change={12}
          icon={Users}
          variant="primary"
        />
        <StatsCard
          title="OPD Today"
          value="156"
          change={8}
          icon={Stethoscope}
          variant="success"
        />
        <StatsCard
          title="Appointments"
          value="48"
          change={5}
          icon={Calendar}
          variant="info"
        />
        <StatsCard
          title="Bed Occupancy"
          value="82%"
          change={-2}
          icon={BedDouble}
          variant="warning"
        />
        <StatsCard
          title="Today's Revenue"
          value="₹4.8L"
          change={23}
          icon={DollarSign}
          variant="purple"
        />
      </div>

      {/* Trust Badges Row */}
      <div className="flex items-center gap-4">
        <div className="trust-badge">
          <Shield className="w-4 h-4 text-success" />
          HIPAA Compliant
        </div>
        <div className="trust-badge">
          <Award className="w-4 h-4 text-primary" />
          ISO 27001
        </div>
        <div className="trust-badge">
          <CheckCircle className="w-4 h-4 text-success" />
          NABH Ready
        </div>
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Critical Alerts */}
      <CriticalAlerts />

      {/* Main Content Grid - Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          <RecentPatients />
          <DepartmentMetrics />
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          <AppointmentsToday />
          <BedOccupancy />
        </div>
      </div>

      {/* Main Content Grid - Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>

        {/* Right Column - 1/3 width */}
        <div>
          <StaffOnDuty />
        </div>
      </div>
    </div>
  );
}
