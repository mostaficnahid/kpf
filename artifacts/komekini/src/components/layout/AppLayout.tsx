import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { 
  LayoutDashboard, 
  Users, 
  Truck, 
  FileText, 
  ShoppingCart, 
  BarChart3, 
  LogOut,
  Inbox,
  ClipboardList
} from "lucide-react";
import { Button } from "@/components/ui/button";

const adminNav = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Buyers", href: "/admin/buyers", icon: Users },
  { name: "Suppliers", href: "/admin/suppliers", icon: Truck },
  { name: "RFQs", href: "/admin/rfqs", icon: FileText },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
];

const buyerNav = [
  { name: "Dashboard", href: "/buyer/dashboard", icon: LayoutDashboard },
  { name: "Requests", href: "/buyer/requests", icon: Inbox },
  { name: "Orders", href: "/buyer/orders", icon: ShoppingCart },
];

const supplierNav = [
  { name: "Dashboard", href: "/supplier/dashboard", icon: LayoutDashboard },
  { name: "Invitations", href: "/supplier/invitations", icon: Inbox },
  { name: "Quotes", href: "/supplier/quotes", icon: ClipboardList },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return <>{children}</>;

  const role = user.roleName;
  const isAdmin = role === "admin" || role === "super_admin" || role === "operations" || role === "ops" || role === "finance";
  const isBuyer = role === "buyer";
  const isSupplier = role === "supplier";

  const nav = isAdmin ? adminNav : isBuyer ? buyerNav : supplierNav;

  return (
    <div className="min-h-screen flex w-full bg-background">
      <aside className="w-64 border-r border-border bg-sidebar flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
          <h1 className="text-xl font-bold text-sidebar-primary">KOMEKINI</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {nav.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'}`}>
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center justify-between">
            <div className="truncate">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user.fullName}</p>
              <p className="text-xs text-sidebar-foreground/70 capitalize truncate">{role.replace('_', ' ')}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={logout} className="text-sidebar-foreground hover:bg-sidebar-accent">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-card flex items-center px-6 md:hidden">
          <h1 className="text-xl font-bold text-primary">KOMEKINI</h1>
        </header>
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
