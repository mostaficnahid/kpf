import { useState } from "react";
import { useListOrders } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const stateColors: Record<string, string> = {
  request_received: "bg-slate-100 text-slate-700",
  rfq_created: "bg-blue-100 text-blue-700",
  rfq_sent_to_suppliers: "bg-indigo-100 text-indigo-700",
  quotes_received: "bg-violet-100 text-violet-700",
  buyer_quote_sent: "bg-amber-100 text-amber-800 border border-amber-300",
  buyer_quote_approved: "bg-yellow-100 text-yellow-800",
  payment_pending: "bg-orange-100 text-orange-800 border border-orange-300",
  payment_received: "bg-lime-100 text-lime-800",
  fulfillment_in_progress: "bg-teal-100 text-teal-800",
  dispatched: "bg-cyan-100 text-cyan-800",
  delivered: "bg-emerald-100 text-emerald-800",
  pod_recorded: "bg-green-100 text-green-800",
  completed: "bg-green-200 text-green-900",
  cancelled: "bg-red-100 text-red-700",
};

function formatState(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

const STATE_PROGRESS: Record<string, number> = {
  request_received: 1, rfq_created: 2, rfq_sent_to_suppliers: 3,
  quotes_received: 4, quotes_evaluated: 5, buyer_quote_sent: 6,
  buyer_quote_approved: 7, payment_pending: 8, payment_received: 9,
  fulfillment_in_progress: 10, dispatched: 11, delivered: 12,
  pod_recorded: 13, completed: 14,
};

export default function BuyerOrdersPage() {
  const { user } = useAuth();
  const [state, setState] = useState("all");
  const [page, setPage] = useState(1);

  const buyerId = user?.buyerId ?? undefined;

  const { data, isLoading, refetch } = useListOrders({
    buyerId,
    state: state !== "all" ? state : undefined,
    page,
    limit: 20,
  });

  const orders = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">My Orders</h1>
        <div className="flex gap-2">
          <Select value={state} onValueChange={v => { setState(v); setPage(1); }}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All States" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All States</SelectItem>
              <SelectItem value="buyer_quote_sent">Quote Awaiting Approval</SelectItem>
              <SelectItem value="payment_pending">Payment Pending</SelectItem>
              <SelectItem value="fulfillment_in_progress">Being Fulfilled</SelectItem>
              <SelectItem value="dispatched">Dispatched</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <Package className="w-12 h-12 text-muted-foreground opacity-40" />
            <div className="text-center">
              <p className="text-lg font-medium">No orders found</p>
              <p className="text-sm text-muted-foreground">Submit a procurement request to create your first order.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const progress = STATE_PROGRESS[order.topLevelState] ?? 0;
            const maxProgress = 14;
            const pct = Math.round((progress / maxProgress) * 100);
            const actionRequired = ["buyer_quote_sent", "payment_pending"].includes(order.topLevelState);

            return (
              <Card key={order.orderId} className={`transition-colors ${actionRequired ? "border-amber-400 bg-amber-50/30" : ""}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-mono font-semibold text-primary">{order.orderRef}</span>
                        <Badge variant="outline" className={`text-xs ${stateColors[order.topLevelState] ?? ""}`}>
                          {formatState(order.topLevelState)}
                        </Badge>
                        {order.urgencyClass === "urgent" && (
                          <Badge variant="destructive" className="text-xs">Urgent</Badge>
                        )}
                        {actionRequired && (
                          <Badge className="text-xs bg-amber-500 text-white">Action Required</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                        {order.supplierName && <span>Supplier: {order.supplierName}</span>}
                        {order.requestedDeliveryDate && <span>Delivery: {order.requestedDeliveryDate}</span>}
                        <span>Created: {new Date(order.createdAt).toLocaleDateString("en-GB")}</span>
                      </div>
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                          <span>Order Progress</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${order.topLevelState === "completed" ? "bg-green-500" : order.topLevelState === "cancelled" ? "bg-red-400" : "bg-primary"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    {order.orderTotal && (
                      <div className="text-right shrink-0">
                        <p className="text-xl font-bold">৳{order.orderTotal.toLocaleString()}</p>
                        {order.paymentOverlayStatus && (
                          <p className="text-xs text-muted-foreground capitalize">{order.paymentOverlayStatus.replace("_", " ")}</p>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {total > 20 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page} of {Math.ceil(total / 20)}</span>
          <Button variant="outline" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
