import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { AppLayout } from "@/components/layout/AppLayout";
import NotFound from "@/pages/not-found";

import LandingPage from "@/pages/LandingPage";
import Login from "@/pages/auth/Login";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import BuyersPage from "@/pages/admin/BuyersPage";
import SuppliersPage from "@/pages/admin/SuppliersPage";
import RfqsPage from "@/pages/admin/RfqsPage";
import OrdersPage from "@/pages/admin/OrdersPage";
import ReportsPage from "@/pages/admin/ReportsPage";
import BuyerDashboard from "@/pages/buyer/BuyerDashboard";
import BuyerRequestsPage from "@/pages/buyer/BuyerRequestsPage";
import BuyerOrdersPage from "@/pages/buyer/BuyerOrdersPage";
import SupplierDashboard from "@/pages/supplier/SupplierDashboard";
import SupplierInvitationsPage from "@/pages/supplier/SupplierInvitationsPage";
import SupplierQuotesPage from "@/pages/supplier/SupplierQuotesPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

const ADMIN_ROLES = new Set(["admin", "super_admin", "operations", "ops", "finance"]);

function getDashboard(role: string) {
  if (ADMIN_ROLES.has(role)) return "/admin/dashboard";
  if (role === "buyer") return "/buyer/dashboard";
  return "/supplier/dashboard";
}

function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) return <Redirect to="/login" />;

  if (roles && !roles.includes(user.roleName) && !roles.some(r => ADMIN_ROLES.has(r) && ADMIN_ROLES.has(user.roleName))) {
    return <Redirect to={getDashboard(user.roleName)} />;
  }

  return <>{children}</>;
}

function Router() {
  const { user } = useAuth();

  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={Login} />

        <Route path="/admin/dashboard">
          <RequireAuth roles={["admin", "super_admin", "operations", "ops", "finance"]}>
            <AdminDashboard />
          </RequireAuth>
        </Route>
        <Route path="/admin/buyers">
          <RequireAuth roles={["admin", "super_admin", "operations", "ops", "finance"]}>
            <BuyersPage />
          </RequireAuth>
        </Route>
        <Route path="/admin/suppliers">
          <RequireAuth roles={["admin", "super_admin", "operations", "ops", "finance"]}>
            <SuppliersPage />
          </RequireAuth>
        </Route>
        <Route path="/admin/rfqs">
          <RequireAuth roles={["admin", "super_admin", "operations", "ops", "finance"]}>
            <RfqsPage />
          </RequireAuth>
        </Route>
        <Route path="/admin/orders">
          <RequireAuth roles={["admin", "super_admin", "operations", "ops", "finance"]}>
            <OrdersPage />
          </RequireAuth>
        </Route>
        <Route path="/admin/reports">
          <RequireAuth roles={["admin", "super_admin", "operations", "ops", "finance"]}>
            <ReportsPage />
          </RequireAuth>
        </Route>

        <Route path="/buyer/dashboard">
          <RequireAuth roles={["buyer"]}>
            <BuyerDashboard />
          </RequireAuth>
        </Route>
        <Route path="/buyer/requests">
          <RequireAuth roles={["buyer"]}>
            <BuyerRequestsPage />
          </RequireAuth>
        </Route>
        <Route path="/buyer/orders">
          <RequireAuth roles={["buyer"]}>
            <BuyerOrdersPage />
          </RequireAuth>
        </Route>

        <Route path="/supplier/dashboard">
          <RequireAuth roles={["supplier"]}>
            <SupplierDashboard />
          </RequireAuth>
        </Route>
        <Route path="/supplier/invitations">
          <RequireAuth roles={["supplier"]}>
            <SupplierInvitationsPage />
          </RequireAuth>
        </Route>
        <Route path="/supplier/quotes">
          <RequireAuth roles={["supplier"]}>
            <SupplierQuotesPage />
          </RequireAuth>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
