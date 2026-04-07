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
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const adminNav = [
  { name: "Dashboard",  href: "/admin/dashboard",  icon: LayoutDashboard },
  { name: "Buyers",     href: "/admin/buyers",      icon: Users },
  { name: "Suppliers",  href: "/admin/suppliers",   icon: Truck },
  { name: "RFQs",       href: "/admin/rfqs",        icon: FileText },
  { name: "Orders",     href: "/admin/orders",      icon: ShoppingCart },
  { name: "Reports",    href: "/admin/reports",     icon: BarChart3 },
];

const buyerNav = [
  { name: "Dashboard", href: "/buyer/dashboard", icon: LayoutDashboard },
  { name: "Requests",  href: "/buyer/requests",  icon: Inbox },
  { name: "Orders",    href: "/buyer/orders",    icon: ShoppingCart },
];

const supplierNav = [
  { name: "Dashboard",   href: "/supplier/dashboard",   icon: LayoutDashboard },
  { name: "Invitations", href: "/supplier/invitations", icon: Inbox },
  { name: "Quotes",      href: "/supplier/quotes",      icon: ClipboardList },
];

const ROLE_META: Record<string, { label: string; dot: string }> = {
  admin:       { label: "Admin",      dot: "bg-amber-400" },
  super_admin: { label: "Super Admin", dot: "bg-amber-400" },
  operations:  { label: "Operations", dot: "bg-amber-400" },
  ops:         { label: "Operations", dot: "bg-amber-400" },
  finance:     { label: "Finance",    dot: "bg-amber-400" },
  buyer:       { label: "Buyer",      dot: "bg-sky-400" },
  supplier:    { label: "Supplier",   dot: "bg-emerald-400" },
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return <>{children}</>;

  const role = user.roleName;
  const isAdmin = ["admin", "super_admin", "operations", "ops", "finance"].includes(role);
  const isBuyer = role === "buyer";

  const nav = isAdmin ? adminNav : isBuyer ? buyerNav : supplierNav;
  const roleMeta = ROLE_META[role] ?? { label: role, dot: "bg-gray-400" };

  return (
    <div className="min-h-screen flex w-full bg-background">

      {/* Sidebar */}
      <aside
        className="w-[220px] shrink-0 border-r hidden md:flex flex-col"
        style={{ background: "hsl(var(--sidebar))", borderColor: "hsl(var(--sidebar-border))" }}
      >
        {/* Logo */}
        <div
          className="h-14 flex items-center gap-2.5 px-4 shrink-0"
          style={{ borderBottom: "1px solid hsl(var(--sidebar-border))" }}
        >
          <div className="w-7 h-7 rounded-md bg-sidebar-primary flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-xs">K</span>
          </div>
          <span className="font-bold text-sm tracking-wide" style={{ color: "hsl(var(--sidebar-foreground))" }}>
            KOMEKINI
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {nav.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? "text-sidebar-primary"
                    : "hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`}
                style={isActive ? { background: "hsl(var(--sidebar-accent))" } : { color: "hsl(var(--sidebar-foreground) / 0.65)" }}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full"
                    style={{ background: "hsl(var(--sidebar-primary))" }}
                  />
                )}
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div
          className="px-2 py-3 shrink-0"
          style={{ borderTop: "1px solid hsl(var(--sidebar-border))" }}
        >
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-md">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold"
              style={{ background: "hsl(var(--sidebar-accent))", color: "hsl(var(--sidebar-foreground))" }}
            >
              {user.fullName?.charAt(0).toUpperCase() ?? "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate" style={{ color: "hsl(var(--sidebar-foreground))" }}>
                {user.fullName}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${roleMeta.dot}`} />
                <span className="text-xs truncate" style={{ color: "hsl(var(--sidebar-foreground) / 0.45)" }}>
                  {roleMeta.label}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              title="Sign out"
              className="w-7 h-7 shrink-0 rounded-md transition-opacity opacity-40 hover:opacity-80"
              style={{ color: "hsl(var(--sidebar-foreground))" }}
            >
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Page */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header
          className="h-14 shrink-0 border-b flex items-center justify-between px-4 md:hidden"
          style={{ background: "hsl(var(--sidebar))", borderColor: "hsl(var(--sidebar-border))" }}
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-xs">K</span>
            </div>
            <span className="font-bold text-sm" style={{ color: "hsl(var(--sidebar-foreground))" }}>
              KOMEKINI
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            className="w-8 h-8 opacity-60 hover:opacity-100"
            style={{ color: "hsl(var(--sidebar-foreground))" }}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </header>

        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
