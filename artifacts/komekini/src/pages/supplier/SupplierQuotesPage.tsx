import { useState } from "react";
import { useListQuotes, useGetRfq, useSubmitQuote } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, ClipboardList, Plus } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useParams, useLocation } from "wouter";

const evalColors: Record<string, string> = {
  pending: "bg-slate-100 text-slate-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  partial: "bg-amber-100 text-amber-700",
};

function QuoteSubmitDialog({
  rfqId,
  supplierId,
  open,
  onClose,
  onSuccess,
}: {
  rfqId: number;
  supplierId: number;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: rfq, isLoading } = useGetRfq(rfqId, { query: { enabled: open } as any });
  const submitMutation = useSubmitQuote();
  const [notes, setNotes] = useState("");
  const [linePrices, setLinePrices] = useState<Record<number, string>>({});

  const handleSubmit = async () => {
    if (!rfq) return;
    const lines = rfq.lines?.map((line: any) => ({
      rfqLineId: line.rfqLineId,
      unitPrice: parseFloat(linePrices[line.rfqLineId] ?? "0"),
      quotedQuantity: parseFloat(line.quantityRequested ?? "0"),
      supplierItemDescription: line.itemDescription,
    })).filter((l: any) => l.unitPrice > 0);

    if (!lines?.length) {
      toast.error("Please enter at least one price.");
      return;
    }

    try {
      await submitMutation.mutateAsync({
        data: { rfqId, supplierId, overallNotes: notes, lines },
      });
      toast.success("Quote submitted successfully.");
      onSuccess();
      onClose();
    } catch {
      toast.error("Failed to submit quote.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit Quote — RFQ-{String(rfqId).padStart(4, "0")}</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="space-y-3 py-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12" />)}
          </div>
        ) : rfq ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-muted/50 p-4 text-sm space-y-1">
              <p><span className="font-medium">Buyer:</span> {rfq.buyerName}</p>
              {rfq.requestedDeliveryDate && <p><span className="font-medium">Delivery:</span> {rfq.requestedDeliveryDate}</p>}
              <p><span className="font-medium">Deadline:</span> {new Date(rfq.quoteDeadlineAt).toLocaleString("en-GB")}</p>
            </div>

            <div>
              <Label className="text-sm font-medium mb-3 block">Line Items — Enter Your Unit Prices (BDT)</Label>
              <div className="space-y-2">
                {(rfq.lines ?? []).map((line: any) => (
                  <div key={line.rfqLineId} className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{line.itemDescription}</p>
                      <p className="text-xs text-muted-foreground">
                        {line.quantityRequested} {line.unit} {line.category ? `· ${line.category}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 w-40 shrink-0">
                      <span className="text-xs text-muted-foreground">৳/unit</span>
                      <Input
                        type="number"
                        placeholder="0.00"
                        className="h-8 text-sm"
                        value={linePrices[line.rfqLineId] ?? ""}
                        onChange={e => setLinePrices(p => ({ ...p, [line.rfqLineId]: e.target.value }))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Overall Notes (optional)</Label>
              <Textarea
                placeholder="Delivery commitment, substitution notes, terms..."
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={submitMutation.isPending}>
                {submitMutation.isPending ? "Submitting..." : "Submit Quote"}
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm py-4">RFQ not found.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function SupplierQuotesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [submitRfqId, setSubmitRfqId] = useState<number | null>(null);

  const supplierId = user?.supplierId ?? undefined;

  const { data, isLoading, refetch } = useListQuotes({
    supplierId,
    page,
  });

  const quotes = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">My Quotes</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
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
                  <TableHead>Received</TableHead>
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
          <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page}</span>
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
