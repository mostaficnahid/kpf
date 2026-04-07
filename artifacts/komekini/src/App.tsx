import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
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

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-2">{title}</h1>
      <p className="text-muted-foreground">This section is coming soon.</p>
    </div>
  );
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={Login} />

        <Route path="/admin/dashboard" component={AdminDashboard} />
        <Route path="/admin/buyers" component={BuyersPage} />
        <Route path="/admin/suppliers" component={SuppliersPage} />
        <Route path="/admin/rfqs" component={RfqsPage} />
        <Route path="/admin/orders" component={OrdersPage} />
        <Route path="/admin/reports" component={ReportsPage} />

        <Route path="/buyer/dashboard" component={BuyerDashboard} />
        <Route path="/buyer/requests" component={BuyerRequestsPage} />
        <Route path="/buyer/orders" component={BuyerOrdersPage} />

        <Route path="/supplier/dashboard" component={SupplierDashboard} />
        <Route path="/supplier/invitations" component={SupplierInvitationsPage} />
        <Route path="/supplier/quotes" component={SupplierQuotesPage} />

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
