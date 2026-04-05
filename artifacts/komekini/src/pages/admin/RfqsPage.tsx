import { useState } from "react";
import { useListRfqs as useGetRfqs } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw } from "lucide-react";

const routingStatusColors: Record<string, string> = {
  not_started: "bg-slate-100 text-slate-600",
  quotes_open: "bg-blue-100 text-blue-700",
  routing: "bg-indigo-100 text-indigo-700",
  closed: "bg-green-100 text-green-700",
  expired: "bg-gray-100 text-gray-600",
};

const awardStatusColors: Record<string, string> = {
  not_ready: "bg-slate-100 text-slate-600",
  awarded: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function RfqsPage() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useGetRfqs({
    status: status !== "all" ? status : undefined,
    page,
    limit: 20,
  });

  const rfqs = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">RFQs</h1>
        <Badge variant="outline" className="text-sm">{total} total</Badge>
      </div>

      <div className="flex gap-3">
        <Select value={status} onValueChange={v => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Routing Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="quotes_open">Quotes Open</SelectItem>
            <SelectItem value="routing">Routing</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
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
                <TableHead>RFQ ID</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Routing Status</TableHead>
                <TableHead>Award Status</TableHead>
                <TableHead>Quote Deadline</TableHead>
                <TableHead>Delivery Date</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : rfqs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">No RFQs found</TableCell>
                </TableRow>
              ) : rfqs.map(rfq => (
                <TableRow key={rfq.rfqId}>
                  <TableCell>
                    <span className="font-mono text-sm">RFQ-{String(rfq.rfqId).padStart(4, "0")}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{rfq.buyerName ?? `Buyer #${rfq.buyerId}`}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm capitalize">{rfq.rfqClass}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${routingStatusColors[rfq.routingStatus] ?? ""}`}>
                      {rfq.routingStatus?.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${awardStatusColors[rfq.awardStatus] ?? ""}`}>
                      {rfq.awardStatus?.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{new Date(rfq.quoteDeadlineAt).toLocaleDateString("en-GB")}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{rfq.requestedDeliveryDate ?? "—"}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">{new Date(rfq.createdAt).toLocaleDateString("en-GB")}</span>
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
          <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page}</span>
          <Button variant="outline" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
