import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Stethoscope,
  BedDouble,
  FlaskConical,
  Pill,
  Activity,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  UserCircle,
  Building2,
  Ambulance,
  Scissors,
  Package,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NavItem {
  title: string;
  icon: React.ElementType;
  href: string;
  badge?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navigation: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { title: "Dashboard", icon: LayoutDashboard, href: "/" },
      { title: "Patients", icon: Users, href: "/patients" },
      { title: "Appointments", icon: Calendar, href: "/appointments", badge: 12 },
    ],
  },
  {
    title: "Clinical",
    items: [
      { title: "OPD", icon: Stethoscope, href: "/opd" },
      { title: "IPD", icon: BedDouble, href: "/ipd" },
      { title: "Emergency", icon: Ambulance, href: "/emergency", badge: 3 },
      { title: "Operation Theatre", icon: Scissors, href: "/ot" },
    ],
  },
  {
    title: "Diagnostics",
    items: [
      { title: "Laboratory", icon: FlaskConical, href: "/lab" },
      { title: "Radiology", icon: Activity, href: "/radiology" },
      { title: "Pharmacy", icon: Pill, href: "/pharmacy" },
    ],
  },
  {
    title: "Administration",
    items: [
      { title: "Billing", icon: DollarSign, href: "/billing" },
      { title: "Inventory", icon: Package, href: "/inventory" },
      { title: "Reports", icon: FileText, href: "/reports" },
      { title: "Settings", icon: Settings, href: "/settings" },
    ],
  },
];

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={cn(
        "bg-sidebar text-sidebar-foreground h-screen flex flex-col transition-all duration-300 ease-in-out relative",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sidebar-primary to-success flex items-center justify-center shadow-lg">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="font-heading font-bold text-lg text-white tracking-tight">MedCore</h1>
              <p className="text-[10px] text-sidebar-foreground/50 font-medium">Hospital Management</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        {navigation.map((group) => (
          <div key={group.title} className="mb-6">
            {!collapsed && (
              <h3 className="px-4 mb-2 text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40">
                {group.title}
              </h3>
            )}
            <ul className="space-y-1 px-2">
              {group.items.map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;

                const linkContent = (
                  <NavLink
                    to={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/30"
                        : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                    )}
                  >
                    <Icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-current")} />
                    {!collapsed && (
                      <>
                        <span className="flex-1">{item.title}</span>
                        {item.badge && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-accent text-accent-foreground">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );

                return (
                  <li key={item.title}>
                    {collapsed ? (
                      <Tooltip delayDuration={0}>
                        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                        <TooltipContent side="right" className="flex items-center gap-2">
                          {item.title}
                          {item.badge && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-accent text-accent-foreground">
                              {item.badge}
                            </span>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      linkContent
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border-2 border-border shadow-lg hover:bg-muted"
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3 text-foreground" />
        ) : (
          <ChevronLeft className="w-3 h-3 text-foreground" />
        )}
      </Button>

      {/* User Section */}
      <div className={cn("p-4 border-t border-sidebar-border", collapsed && "px-2")}>
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-sidebar-accent flex items-center justify-center">
              <UserCircle className="w-6 h-6 text-sidebar-foreground/70" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-success rounded-full border-2 border-sidebar" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 animate-fade-in">
              <p className="text-sm font-semibold text-white truncate">Dr. Sarah Chen</p>
              <p className="text-xs text-sidebar-foreground/50 truncate">Cardiologist</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
