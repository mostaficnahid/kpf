import { useState } from "react";
import { useGetRfq, useSubmitQuote } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export function QuoteSubmitDialog({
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
      await submitMutation.mutateAsync({ data: { rfqId, supplierId, overallNotes: notes, lines } });
      toast.success("Quote submitted successfully.");
      onSuccess();
      onClose();
      setNotes("");
      setLinePrices({});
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
                        {line.quantityRequested} {line.unit}{line.category ? ` · ${line.category}` : ""}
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
