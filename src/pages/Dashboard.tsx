import { Users, Calendar, BedDouble, DollarSign } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { BedOccupancy } from "@/components/dashboard/BedOccupancy";
import { RecentPatients } from "@/components/dashboard/RecentPatients";
import { AppointmentsToday } from "@/components/dashboard/AppointmentsToday";
import { DepartmentMetrics } from "@/components/dashboard/DepartmentMetrics";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { CriticalAlerts } from "@/components/dashboard/CriticalAlerts";

export default function Dashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">
            Good morning, Dr. Chen
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening at MedCore Hospital today
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Patients"
          value="1,284"
          change={12.5}
          icon={Users}
          variant="primary"
        />
        <StatsCard
          title="Appointments"
          value="156"
          change={8.2}
          icon={Calendar}
          variant="success"
        />
        <StatsCard
          title="Bed Occupancy"
          value="82%"
          change={-2.4}
          icon={BedDouble}
          variant="warning"
        />
        <StatsCard
          title="Revenue Today"
          value="₹4.2L"
          change={15.3}
          icon={DollarSign}
          variant="default"
        />
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Critical Alerts */}
      <CriticalAlerts />

      {/* Main Content Grid */}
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
    </div>
  );
}
