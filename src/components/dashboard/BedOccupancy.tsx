import { cn } from "@/lib/utils";

interface BedOccupancyProps {
  ward: string;
  total: number;
  occupied: number;
  available: number;
  maintenance: number;
}

const wardData: BedOccupancyProps[] = [
  { ward: "General Ward", total: 50, occupied: 42, available: 6, maintenance: 2 },
  { ward: "ICU", total: 20, occupied: 18, available: 1, maintenance: 1 },
  { ward: "Pediatric", total: 30, occupied: 22, available: 7, maintenance: 1 },
  { ward: "Maternity", total: 25, occupied: 20, available: 5, maintenance: 0 },
  { ward: "Cardiac", total: 15, occupied: 13, available: 2, maintenance: 0 },
];

export function BedOccupancy() {
  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-heading font-semibold text-lg">Bed Occupancy</h3>
          <p className="text-sm text-muted-foreground">Real-time bed status by ward</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-destructive/80" />
            <span className="text-muted-foreground">Occupied</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-success" />
            <span className="text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-muted" />
            <span className="text-muted-foreground">Maintenance</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {wardData.map((ward) => {
          const occupancyPercent = (ward.occupied / ward.total) * 100;
          const availablePercent = (ward.available / ward.total) * 100;
          const maintenancePercent = (ward.maintenance / ward.total) * 100;

          return (
            <div key={ward.ward} className="group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">{ward.ward}</span>
                <span className="text-sm text-muted-foreground">
                  {ward.occupied}/{ward.total} beds
                </span>
              </div>
              <div className="h-2.5 bg-muted rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-destructive/80 transition-all duration-500 group-hover:bg-destructive"
                  style={{ width: `${occupancyPercent}%` }}
                />
                <div
                  className="h-full bg-success transition-all duration-500"
                  style={{ width: `${availablePercent}%` }}
                />
                <div
                  className="h-full bg-muted-foreground/30"
                  style={{ width: `${maintenancePercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
        <div className="text-center">
          <p className="text-2xl font-heading font-bold text-foreground">140</p>
          <p className="text-xs text-muted-foreground">Total Beds</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-heading font-bold text-destructive">115</p>
          <p className="text-xs text-muted-foreground">Occupied</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-heading font-bold text-success">21</p>
          <p className="text-xs text-muted-foreground">Available</p>
        </div>
      </div>
    </div>
  );
}
