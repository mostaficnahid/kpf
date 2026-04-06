import { useState } from "react";
import { useListRfqs } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, Inbox, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

const invStatusColors: Record<string, string> = {
  sent: "bg-amber-100 text-amber-800",
  responded: "bg-green-100 text-green-800",
  declined: "bg-red-100 text-red-700",
  expired: "bg-gray-100 text-gray-600",
};

export default function SupplierInvitationsPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(1);

  // List all open RFQs that have invitations
  const { data, isLoading, refetch } = useListRfqs({
    status: "quotes_open",
    page,
    limit: 20,
  });

  const rfqs = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">RFQ Invitations</h1>
        <Button variant="outline" size="icon" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        Below are open RFQs you have been invited to quote on. Submit your best price before the deadline.
      </p>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : rfqs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <Inbox className="w-12 h-12 text-muted-foreground opacity-40" />
            <div className="text-center">
              <p className="text-lg font-medium">No open invitations</p>
              <p className="text-sm text-muted-foreground">You'll see RFQs here once you're invited to quote.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rfqs.map(rfq => {
            const deadline = new Date(rfq.quoteDeadlineAt);
            const now = new Date();
            const hoursLeft = Math.max(0, Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60)));
            const isUrgent = hoursLeft < 6;

            return (
              <Card key={rfq.rfqId} className={`transition-colors cursor-pointer hover:bg-muted/30 ${isUrgent ? "border-red-300" : ""}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-mono font-semibold text-primary">RFQ-{String(rfq.rfqId).padStart(4, "0")}</span>
                        <Badge variant="outline" className="bg-blue-100 text-blue-700 text-xs">
                          {rfq.rfqClass}
                        </Badge>
                        {isUrgent && (
                          <Badge variant="destructive" className="text-xs">Deadline Soon!</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                        <span>Buyer: {rfq.buyerName ?? `Buyer #${rfq.buyerId}`}</span>
                        {rfq.requestedDeliveryDate && <span>Delivery: {rfq.requestedDeliveryDate}</span>}
                        <span className={`font-medium ${isUrgent ? "text-red-600" : ""}`}>
                          Quote Deadline: {deadline.toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                          {hoursLeft > 0 ? ` (${hoursLeft}h left)` : " (Expired)"}
                        </span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => setLocation(`/supplier/quotes/submit/${rfq.rfqId}`)}
                    >
                      Submit Quote <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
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
          <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page}</span>
          <Button variant="outline" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
