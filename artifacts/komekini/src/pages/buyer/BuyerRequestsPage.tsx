import { useState } from "react";
import { useListRequests, useCreateRequest } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, RefreshCw, FileText } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = {
  intake: "bg-slate-100 text-slate-700",
  processing: "bg-blue-100 text-blue-700",
  converted: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function BuyerRequestsPage() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [rawText, setRawText] = useState("");
  const [urgency, setUrgency] = useState("standard");
  const [deliveryDate, setDeliveryDate] = useState("");

  const buyerId = user?.buyerId ?? undefined;

  const { data, isLoading, refetch } = useListRequests({
    buyerId,
    page,
    limit: 20,
  });

  const createMutation = useCreateRequest();

  const requests = data?.data ?? [];
  const total = data?.total ?? 0;

  const handleCreate = async () => {
    if (!rawText.trim()) {
      toast.error("Please describe what you need.");
      return;
    }
    if (!buyerId) {
      toast.error("No buyer account linked.");
      return;
    }
    try {
      await createMutation.mutateAsync({
        data: {
          buyerId,
          rawRequestText: rawText,
          urgencyClass: urgency,
          requestedDeliveryDate: deliveryDate || undefined,
          lines: [],
        },
      });
      toast.success("Request submitted successfully.");
      setOpen(false);
      setRawText("");
      setUrgency("standard");
      setDeliveryDate("");
      refetch();
    } catch {
      toast.error("Failed to submit request.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">My Requests</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" /> New Request
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Submit Procurement Request</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>What do you need?</Label>
                  <Textarea
                    placeholder="e.g., 50kg chicken, 30 dozen eggs, 20kg tomatoes — need by Thursday morning"
                    rows={4}
                    value={rawText}
                    onChange={e => setRawText(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">Describe your items in plain text. Our ops team will process and convert it into a formal RFQ.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Urgency</Label>
                    <Select value={urgency} onValueChange={setUrgency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="urgent">Urgent (same/next day)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Delivery Date (optional)</Label>
                    <Input
                      type="date"
                      value={deliveryDate}
                      onChange={e => setDeliveryDate(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreate} disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Submitting..." : "Submit Request"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16" />)}
        </div>
      ) : requests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <FileText className="w-12 h-12 text-muted-foreground opacity-40" />
            <div className="text-center">
              <p className="text-lg font-medium">No requests yet</p>
              <p className="text-sm text-muted-foreground">Submit your first procurement request to get started.</p>
            </div>
            <Button onClick={() => setOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> New Request
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Delivery Date</TableHead>
                  <TableHead>Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map(req => (
                  <TableRow key={req.requestId}>
                    <TableCell>
                      <span className="font-mono text-sm">REQ-{String(req.requestId).padStart(4, "0")}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm line-clamp-2 max-w-xs">{req.rawRequestText ?? "—"}</span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={req.urgencyClass === "urgent" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}
                      >
                        {req.urgencyClass}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusColors[req.currentTopLevelState] ?? ""}>
                        {req.currentTopLevelState}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{req.requestedDeliveryDate ?? "—"}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString("en-GB")}
                      </span>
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
    </div>
  );
}
