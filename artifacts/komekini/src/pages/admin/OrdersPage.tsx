import { useState } from "react";
import { useListOrders as useGetOrders, useTransitionOrder } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, RefreshCw, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const stateColors: Record<string, string> = {
  request_received: "bg-slate-100 text-slate-700",
  rfq_created: "bg-blue-100 text-blue-700",
  rfq_sent_to_suppliers: "bg-indigo-100 text-indigo-700",
  quotes_received: "bg-violet-100 text-violet-700",
  quotes_evaluated: "bg-purple-100 text-purple-700",
  buyer_quote_sent: "bg-amber-100 text-amber-700",
  buyer_quote_approved: "bg-yellow-100 text-yellow-700",
  payment_pending: "bg-orange-100 text-orange-700",
  payment_received: "bg-lime-100 text-lime-700",
  fulfillment_in_progress: "bg-teal-100 text-teal-700",
  dispatched: "bg-cyan-100 text-cyan-700",
  delivered: "bg-emerald-100 text-emerald-700",
  pod_recorded: "bg-green-100 text-green-700",
  completed: "bg-green-200 text-green-800",
  cancelled: "bg-red-100 text-red-700",
  expired: "bg-gray-100 text-gray-600",
};

const urgencyColors: Record<string, string> = {
  urgent: "bg-red-100 text-red-700",
  standard: "bg-slate-100 text-slate-600",
};

function formatState(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [state, setState] = useState("all");
  const [urgency, setUrgency] = useState("all");
  const [page, setPage] = useState(1);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

  const { data, isLoading, refetch } = useGetOrders({
    state: state !== "all" ? state : undefined,
    urgency: urgency !== "all" ? urgency : undefined,
    page,
    limit: 20,
  });

  const orders = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <Badge variant="outline" className="text-sm">{total} total</Badge>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Select value={state} onValueChange={v => { setState(v); setPage(1); }}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="State" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All States</SelectItem>
            <SelectItem value="request_received">Request Received</SelectItem>
            <SelectItem value="rfq_created">RFQ Created</SelectItem>
            <SelectItem value="quotes_received">Quotes Received</SelectItem>
            <SelectItem value="buyer_quote_sent">Buyer Quote Sent</SelectItem>
            <SelectItem value="payment_pending">Payment Pending</SelectItem>
            <SelectItem value="fulfillment_in_progress">Fulfillment</SelectItem>
            <SelectItem value="dispatched">Dispatched</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={urgency} onValueChange={v => { setUrgency(v); setPage(1); }}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Urgency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="standard">Standard</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order Ref</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Urgency</TableHead>
                <TableHead>Total (BDT)</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">No orders found</TableCell>
                </TableRow>
              ) : orders.map(order => (
                <TableRow key={order.orderId} className="cursor-pointer hover:bg-muted/40">
                  <TableCell>
                    <span className="font-mono text-sm font-medium">{order.orderRef}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{order.buyerName ?? `Buyer #${order.buyerId}`}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{order.supplierName ?? "—"}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${stateColors[order.topLevelState] ?? ""}`}>
                      {formatState(order.topLevelState)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${urgencyColors[order.urgencyClass] ?? ""}`}>
                      {order.urgencyClass}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {order.orderTotal ? (
                      <span className="font-medium">৳{order.orderTotal.toLocaleString()}</span>
                    ) : "—"}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {order.requestedDeliveryDate ?? "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("en-GB")}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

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
