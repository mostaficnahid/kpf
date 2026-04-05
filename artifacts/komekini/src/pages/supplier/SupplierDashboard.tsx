import { useGetSupplierDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Inbox, ClipboardCheck, ShoppingCart, Star } from "lucide-react";

export default function SupplierDashboard() {
  const { data, isLoading } = useGetSupplierDashboard();

  if (isLoading) return <div className="flex items-center justify-center min-h-40"><div className="text-muted-foreground">Loading...</div></div>;
  if (!data) return null;

  const statCards = [
    { label: "Open Invitations", value: data.openInvitations, icon: Inbox, color: "text-amber-600" },
    { label: "Quotes Submitted", value: data.quotesSubmitted, icon: ClipboardCheck, color: "text-blue-600" },
    { label: "Active Orders", value: data.activeOrders, icon: ShoppingCart, color: "text-green-600" },
    { label: "Composite Score", value: data.compositeScore ? `${data.compositeScore}` : "—", icon: Star, color: "text-purple-600" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Supplier Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{value}</div>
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
