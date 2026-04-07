import { useGetSupplierDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Inbox, ClipboardCheck, ShoppingCart, Star } from "lucide-react";

export default function SupplierDashboard() {
  const { data, isLoading } = useGetSupplierDashboard();

  if (isLoading) return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="h-48" />
    </div>
  );
  if (!data) return null;

  const statCards = [
    { label: "Open Invitations", value: data.openInvitations,                              icon: Inbox,          iconBg: "bg-amber-50",  color: "text-amber-600" },
    { label: "Quotes Submitted", value: data.quotesSubmitted,                              icon: ClipboardCheck, iconBg: "bg-blue-50",   color: "text-blue-600" },
    { label: "Active Orders",    value: data.activeOrders,                                 icon: ShoppingCart,   iconBg: "bg-emerald-50", color: "text-emerald-600" },
    { label: "Composite Score",  value: data.compositeScore ? `${data.compositeScore}` : "—", icon: Star,       iconBg: "bg-purple-50", color: "text-purple-600" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Supplier Dashboard</h1>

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
          <CardTitle>Recent Quotes</CardTitle>
        </CardHeader>
        <CardContent>
          {(!data.recentQuotes || data.recentQuotes.length === 0) ? (
            <p className="text-muted-foreground text-sm py-4">No quotes submitted yet</p>
          ) : (
            <div className="space-y-3">
              {(data.recentQuotes ?? []).map((quote: any) => (
                <div key={quote.quoteId} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <div>
                    <p className="font-medium text-sm">Quote #{quote.quoteId} — RFQ #{quote.rfqId}</p>
                    <p className="text-xs text-muted-foreground">{new Date(quote.quoteReceivedAt).toLocaleDateString("en-GB")}</p>
                  </div>
                  <Badge variant="outline" className={
                    quote.evaluationStatus === "accepted" ? "bg-green-100 text-green-700" :
                    quote.evaluationStatus === "rejected" ? "bg-red-100 text-red-700" :
                    "bg-slate-100 text-slate-700"
                  }>
                    {quote.evaluationStatus}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
