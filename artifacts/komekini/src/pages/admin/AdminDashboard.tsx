import { useGetAdminDashboard, useGetGmvTrend } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Users, AlertCircle, TrendingUp, FileText, Clock, DollarSign, Package } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

const stateColors: Record<string, string> = {
  request_received: "bg-slate-100 text-slate-700",
  rfq_created: "bg-blue-100 text-blue-700",
  buyer_quote_sent: "bg-amber-100 text-amber-700",
  payment_pending: "bg-orange-100 text-orange-700",
  fulfillment_in_progress: "bg-teal-100 text-teal-700",
  dispatched: "bg-cyan-100 text-cyan-700",
  delivered: "bg-emerald-100 text-emerald-700",
  completed: "bg-green-200 text-green-800",
  cancelled: "bg-red-100 text-red-700",
};

function formatState(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function StatCard({ label, value, sub, icon: Icon, iconBg = "bg-muted", iconClass = "text-muted-foreground", valueClass = "" }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; iconBg?: string; iconClass?: string; valueClass?: string;
}) {
  return (
    <Card className="shadow-sm">
      <CardContent className="pt-5 pb-5 px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">{label}</p>
            <p className={`text-2xl font-bold leading-none ${valueClass}`}>{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1.5 leading-snug">{sub}</p>}
          </div>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
            <Icon className={`h-4 w-4 ${iconClass}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { data: dashboard, isLoading } = useGetAdminDashboard();
  const { data: gmvTrend } = useGetGmvTrend();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    );
  }

  if (!dashboard) return null;
  const trend = gmvTrend ?? [];
  const queueItems = Object.entries(dashboard.queueBreakdown ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Operations Overview</h1>
        <Badge variant="outline" className="text-xs">
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="GMV Today" value={`৳${dashboard.gmvToday.toLocaleString()}`} sub={`৳${dashboard.gmv30Days.toLocaleString()} last 30 days`} icon={TrendingUp} iconBg="bg-emerald-50" iconClass="text-emerald-600" />
        <StatCard label="Active Orders" value={dashboard.ordersActive} sub={`${dashboard.ordersToday} created today`} icon={ShoppingCart} iconBg="bg-blue-50" iconClass="text-blue-600" />
        <StatCard label="Urgent Orders" value={dashboard.ordersUrgent} sub={`${dashboard.disputesOpen} open disputes`} icon={AlertCircle} iconBg="bg-red-50" iconClass="text-red-500" valueClass={dashboard.ordersUrgent > 0 ? "text-red-600" : ""} />
        <StatCard label="Open RFQs" value={dashboard.rfqsOpen} sub={`${dashboard.pendingPayment} pending payment`} icon={FileText} iconBg="bg-indigo-50" iconClass="text-indigo-600" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Buyers" value={dashboard.buyersActive} sub={`${dashboard.buyersPending} pending approval`} icon={Users} iconBg="bg-amber-50" iconClass="text-amber-600" />
        <StatCard label="Requests Today" value={dashboard.requestsToday} icon={Clock} iconBg="bg-amber-50" iconClass="text-amber-500" />
        <StatCard label="Pending Payment" value={dashboard.pendingPayment} icon={DollarSign} iconBg="bg-orange-50" iconClass="text-orange-500" valueClass={dashboard.pendingPayment > 0 ? "text-orange-600" : ""} />
        <StatCard label="Open Disputes" value={dashboard.disputesOpen} icon={Package} iconBg="bg-red-50" iconClass="text-red-400" valueClass={dashboard.disputesOpen > 0 ? "text-red-600" : ""} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {trend.length > 0 && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" /> GMV Trend — Last 7 Days (BDT)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={trend} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v: string) => new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => v >= 1000 ? `৳${(v / 1000).toFixed(0)}k` : `৳${v}`} />
                  <Tooltip formatter={(v: number) => [`৳${v.toLocaleString()}`, "GMV"]} labelFormatter={(l: string) => new Date(l).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} />
                  <Bar dataKey="gmv" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
        {queueItems.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="text-base">Queue Breakdown</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {queueItems.map(([queue, count]) => (
                <div key={queue} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground capitalize truncate pr-2">{queue.replace(/_/g, " ")}</span>
                  <Badge variant="secondary" className="font-mono text-xs shrink-0">{count}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {(dashboard.recentOrders?.length ?? 0) > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Orders</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {dashboard.recentOrders.slice(0, 8).map((order: any) => (
                <div key={order.orderId} className="flex items-center gap-4 px-6 py-3 hover:bg-muted/30 transition-colors">
                  <span className="font-mono text-sm font-medium text-primary w-28 shrink-0">{order.orderRef}</span>
                  <span className="text-sm flex-1 truncate text-muted-foreground">{order.buyerName ?? `Buyer #${order.buyerId}`}</span>
                  {order.orderTotal && <span className="text-sm font-medium w-24 text-right shrink-0">৳{order.orderTotal.toLocaleString()}</span>}
                  <Badge variant="outline" className={`text-xs shrink-0 ${stateColors[order.topLevelState] ?? "bg-slate-100 text-slate-700"}`}>{formatState(order.topLevelState)}</Badge>
                  {order.urgencyClass === "urgent" && <Badge variant="destructive" className="text-xs shrink-0">Urgent</Badge>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
