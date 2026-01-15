import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Plus,
  Package,
  AlertTriangle,
  TrendingDown,
  MoreHorizontal,
  Download,
  Upload,
  Boxes,
  CheckCircle2,
  Clock,
  RefreshCw,
  Pill,
  Droplets,
  Syringe,
  Bandage,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: "medicines" | "consumables" | "equipment" | "surgical";
  subcategory: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  unitPrice: number;
  expiryDate?: string;
  supplier: string;
  lastRestocked: string;
  status: "in-stock" | "low-stock" | "out-of-stock" | "expiring-soon";
}

const inventoryItems: InventoryItem[] = [
  {
    id: "1",
    sku: "MED-001",
    name: "Paracetamol 500mg",
    category: "medicines",
    subcategory: "Analgesics",
    currentStock: 45,
    minStock: 100,
    maxStock: 500,
    unit: "strips",
    unitPrice: 25,
    expiryDate: "2025-06-15",
    supplier: "Sun Pharma",
    lastRestocked: "2024-01-10",
    status: "low-stock",
  },
  {
    id: "2",
    sku: "MED-002",
    name: "Amoxicillin 250mg",
    category: "medicines",
    subcategory: "Antibiotics",
    currentStock: 28,
    minStock: 50,
    maxStock: 200,
    unit: "strips",
    unitPrice: 85,
    expiryDate: "2024-03-20",
    supplier: "Cipla",
    lastRestocked: "2024-01-05",
    status: "low-stock",
  },
  {
    id: "3",
    sku: "MED-003",
    name: "Insulin Glargine 100IU",
    category: "medicines",
    subcategory: "Antidiabetics",
    currentStock: 8,
    minStock: 20,
    maxStock: 50,
    unit: "vials",
    unitPrice: 1250,
    expiryDate: "2024-04-10",
    supplier: "Novo Nordisk",
    lastRestocked: "2024-01-02",
    status: "low-stock",
  },
  {
    id: "4",
    sku: "CON-001",
    name: "Surgical Gloves (Large)",
    category: "consumables",
    subcategory: "Gloves",
    currentStock: 500,
    minStock: 200,
    maxStock: 1000,
    unit: "pairs",
    unitPrice: 15,
    supplier: "MedPro Supplies",
    lastRestocked: "2024-01-12",
    status: "in-stock",
  },
  {
    id: "5",
    sku: "CON-002",
    name: "Disposable Syringes 5ml",
    category: "consumables",
    subcategory: "Syringes",
    currentStock: 350,
    minStock: 300,
    maxStock: 800,
    unit: "pcs",
    unitPrice: 8,
    supplier: "BD Medical",
    lastRestocked: "2024-01-08",
    status: "in-stock",
  },
  {
    id: "6",
    sku: "SUR-001",
    name: "Suture Kit (Silk 3-0)",
    category: "surgical",
    subcategory: "Sutures",
    currentStock: 0,
    minStock: 50,
    maxStock: 150,
    unit: "kits",
    unitPrice: 180,
    supplier: "Ethicon",
    lastRestocked: "2023-12-28",
    status: "out-of-stock",
  },
  {
    id: "7",
    sku: "MED-004",
    name: "Omeprazole 20mg",
    category: "medicines",
    subcategory: "Antacids",
    currentStock: 120,
    minStock: 75,
    maxStock: 300,
    unit: "strips",
    unitPrice: 45,
    expiryDate: "2024-02-28",
    supplier: "Dr. Reddy's",
    lastRestocked: "2024-01-11",
    status: "expiring-soon",
  },
  {
    id: "8",
    sku: "EQP-001",
    name: "Digital Thermometer",
    category: "equipment",
    subcategory: "Diagnostics",
    currentStock: 45,
    minStock: 20,
    maxStock: 100,
    unit: "pcs",
    unitPrice: 350,
    supplier: "Omron",
    lastRestocked: "2024-01-06",
    status: "in-stock",
  },
];

const statusStyles = {
  "in-stock": { badge: "bg-success/10 text-success border-success/20", label: "In Stock" },
  "low-stock": { badge: "bg-warning/10 text-warning border-warning/20", label: "Low Stock" },
  "out-of-stock": { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Out of Stock" },
  "expiring-soon": { badge: "bg-purple/10 text-purple border-purple/20", label: "Expiring Soon" },
};

const categoryIcons = {
  medicines: Pill,
  consumables: Droplets,
  equipment: Package,
  surgical: Syringe,
};

export default function InventoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const filteredItems = inventoryItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "low-stock" && ["low-stock", "out-of-stock"].includes(item.status)) ||
      (activeTab === "expiring" && item.status === "expiring-soon") ||
      item.status === activeTab;

    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;

    return matchesSearch && matchesTab && matchesCategory;
  });

  const totalItems = inventoryItems.length;
  const lowStockCount = inventoryItems.filter((i) => i.status === "low-stock").length;
  const outOfStockCount = inventoryItems.filter((i) => i.status === "out-of-stock").length;
  const expiringCount = inventoryItems.filter((i) => i.status === "expiring-soon").length;
  const totalValue = inventoryItems.reduce((sum, i) => sum + (i.currentStock * i.unitPrice), 0);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Inventory Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Stock tracking and supply chain management
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Boxes className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Items</p>
                <p className="text-2xl font-heading font-bold">{totalItems}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Low Stock</p>
                <p className="text-2xl font-heading font-bold text-warning">{lowStockCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Out of Stock</p>
                <p className="text-2xl font-heading font-bold text-destructive">{outOfStockCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Expiring</p>
                <p className="text-2xl font-heading font-bold">{expiringCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Stock Value</p>
                <p className="text-2xl font-heading font-bold">₹{(totalValue / 1000).toFixed(0)}K</p>
              </div>
            </div>
          </div>
        </div>

        {/* Inventory List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All Items ({totalItems})
                </TabsTrigger>
                <TabsTrigger value="low-stock" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <TrendingDown className="w-4 h-4 mr-1.5" />
                  Low/Out ({lowStockCount + outOfStockCount})
                </TabsTrigger>
                <TabsTrigger value="expiring" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Clock className="w-4 h-4 mr-1.5" />
                  Expiring ({expiringCount})
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40 h-9">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="medicines">Medicines</SelectItem>
                    <SelectItem value="consumables">Consumables</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="surgical">Surgical</SelectItem>
                  </SelectContent>
                </Select>

                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <InventoryList items={filteredItems} />
            </TabsContent>
            <TabsContent value="low-stock" className="mt-0">
              <InventoryList items={filteredItems} />
            </TabsContent>
            <TabsContent value="expiring" className="mt-0">
              <InventoryList items={filteredItems} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function InventoryList({ items }: { items: InventoryItem[] }) {
  if (items.length === 0) {
    return (
      <div className="p-12 text-center">
        <Package className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No items found</h3>
        <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Item
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Category
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Stock Level
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Unit Price
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Expiry
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Status
            </th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => {
            const CategoryIcon = categoryIcons[item.category];
            const stockPercentage = (item.currentStock / item.maxStock) * 100;

            return (
              <tr
                key={item.id}
                className={cn(
                  "hover:bg-muted/30 transition-colors",
                  item.status === "out-of-stock" && "bg-destructive/5",
                  item.status === "expiring-soon" && "bg-purple/5"
                )}
              >
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <CategoryIcon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{item.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm capitalize">{item.category}</p>
                  <p className="text-xs text-muted-foreground">{item.subcategory}</p>
                </td>
                <td className="py-4 px-4">
                  <div className="w-32">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold">{item.currentStock}</span>
                      <span className="text-xs text-muted-foreground">/ {item.maxStock} {item.unit}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full transition-all",
                          stockPercentage <= 20 ? "bg-destructive" :
                          stockPercentage <= 40 ? "bg-warning" : "bg-success"
                        )}
                        style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-semibold">₹{item.unitPrice}</p>
                  <p className="text-xs text-muted-foreground">per {item.unit.slice(0, -1)}</p>
                </td>
                <td className="py-4 px-4">
                  {item.expiryDate ? (
                    <div>
                      <p className="text-sm">{new Date(item.expiryDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</p>
                      <p className="text-xs text-muted-foreground">{item.supplier}</p>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">N/A</span>
                  )}
                </td>
                <td className="py-4 px-4">
                  <Badge variant="outline" className={cn("text-[10px]", statusStyles[item.status].badge)}>
                    {statusStyles[item.status].label}
                  </Badge>
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {item.status !== "in-stock" && (
                      <Button size="sm" variant="outline">
                        <RefreshCw className="w-4 h-4 mr-1" />
                        Reorder
                      </Button>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Edit Item</DropdownMenuItem>
                        <DropdownMenuItem>Stock Adjustment</DropdownMenuItem>
                        <DropdownMenuItem>View History</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Delete Item</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
