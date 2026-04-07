import { useState } from "react";
import { useListQuotes } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, ClipboardList } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { QuoteSubmitDialog } from "@/components/supplier/QuoteSubmitDialog";

const evalColors: Record<string, string> = {
  pending: "bg-slate-100 text-slate-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  partial: "bg-amber-100 text-amber-700",
};

export default function SupplierQuotesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [submitRfqId, setSubmitRfqId] = useState<number | null>(null);

  const supplierId = user?.supplierId ?? undefined;

  const { data, isLoading, refetch } = useListQuotes({ supplierId, page });

  const quotes = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">My Quotes</h1>
        <Button variant="outline" size="icon" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16" />)}
        </div>
      ) : quotes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <ClipboardList className="w-12 h-12 text-muted-foreground opacity-40" />
            <div className="text-center">
              <p className="text-lg font-medium">No quotes submitted yet</p>
              <p className="text-sm text-muted-foreground">Go to Invitations to respond to open RFQs.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quote ID</TableHead>
                  <TableHead>RFQ</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Normalization</TableHead>
                  <TableHead>Evaluation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotes.map((quote: any) => (
                  <TableRow key={quote.quoteId}>
                    <TableCell>
                      <span className="font-mono text-sm">QTE-{String(quote.quoteId).padStart(4, "0")}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">RFQ-{String(quote.rfqId).padStart(4, "0")}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {new Date(quote.quoteReceivedAt).toLocaleDateString("en-GB")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${evalColors[quote.normalizationStatus] ?? ""}`}>
                        {quote.normalizationStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${evalColors[quote.evaluationStatus] ?? ""}`}>
                        {quote.evaluationStatus}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {total > 20 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page} of {Math.ceil(total / 20)}</span>
          <Button variant="outline" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}

      {submitRfqId && supplierId && (
        <QuoteSubmitDialog
          rfqId={submitRfqId}
          supplierId={supplierId}
          open={true}
          onClose={() => setSubmitRfqId(null)}
          onSuccess={() => refetch()}
        />
      )}
    </div>
  );
}
