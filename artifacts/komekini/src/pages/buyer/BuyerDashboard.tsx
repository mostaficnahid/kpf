import { useGetBuyerDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, Clock, FileText, Package } from "lucide-react";

const stateColors: Record<string, string> = {
  request_received: "bg-slate-100 text-slate-700",
  rfq_created: "bg-blue-100 text-blue-700",
  buyer_quote_sent: "bg-amber-100 text-amber-700",
  payment_pending: "bg-orange-100 text-orange-700",
  dispatched: "bg-cyan-100 text-cyan-700",
  delivered: "bg-emerald-100 text-emerald-700",
  completed: "bg-green-200 text-green-800",
  cancelled: "bg-red-100 text-red-700",
};

export default function BuyerDashboard() {
  const { data, isLoading } = useGetBuyerDashboard();

  if (isLoading) return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
  if (!data) return null;

  const statCards = [
    { label: "Active Orders",  value: data.activeOrders,  icon: ShoppingCart, iconBg: "bg-blue-50",   color: "text-blue-600" },
    { label: "Pending Quotes", value: data.pendingQuotes, icon: Clock,         iconBg: "bg-amber-50",  color: "text-amber-600" },
    { label: "Open Requests",  value: data.openRequests,  icon: FileText,      iconBg: "bg-indigo-50", color: "text-indigo-600" },
    { label: "Total Orders",   value: data.totalOrders,   icon: Package,       iconBg: "bg-emerald-50", color: "text-emerald-600" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">My Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, iconBg, color }) => (
          <Card key={label} className="shadow-sm">
            <CardContent className="pt-5 pb-5 px-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">{label}</p>
                  <p className="text-2xl font-bold leading-none">{value}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentOrders?.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {(data.recentOrders ?? []).map((order: any) => (
                <div key={order.orderId} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <div>
                    <p className="font-mono font-medium text-sm">{order.orderRef}</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString("en-GB")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {order.orderTotal && (
                      <span className="font-medium">৳{order.orderTotal.toLocaleString()}</span>
                    )}
                    <Badge variant="outline" className={`text-xs ${stateColors[order.topLevelState] ?? ""}`}>
                      {order.topLevelState.replace(/_/g, " ")}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
