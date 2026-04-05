import { useState } from "react";
import { useListSuppliers as useGetSuppliers, useApproveSupplier } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Star, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  activated: "bg-green-100 text-green-700 border-green-200",
  screened: "bg-blue-100 text-blue-700 border-blue-200",
  prospect: "bg-amber-100 text-amber-700 border-amber-200",
  suspended: "bg-red-100 text-red-700 border-red-200",
};

const tierColors: Record<string, string> = {
  tier_1: "bg-purple-100 text-purple-700",
  tier_2: "bg-indigo-100 text-indigo-700",
  tier_3: "bg-slate-100 text-slate-700",
};

export default function SuppliersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useGetSuppliers({
    search: search || undefined,
    status: status !== "all" ? status : undefined,
    page,
    limit: 20,
  });

  const approveMutation = useApproveSupplier();

  const handleApprove = async (supplierId: number, newStatus: string) => {
    try {
      await approveMutation.mutateAsync({ supplierId, data: { status: newStatus } });
      toast.success(`Supplier ${newStatus}`);
      refetch();
    } catch {
      toast.error("Failed to update supplier");
    }
  };

  const suppliers = data?.data ?? [];
  const total = data?.total ?? 0;

  function ScoreBar({ score }: { score?: number | null }) {
    if (!score) return <span className="text-muted-foreground text-xs">—</span>;
    const pct = Math.min(100, score);
    const color = score >= 85 ? "bg-green-500" : score >= 70 ? "bg-amber-500" : "bg-red-500";
    return (
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-16 bg-muted rounded-full overflow-hidden">
          <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs">{score.toFixed(0)}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Suppliers</h1>
        <Badge variant="outline" className="text-sm">{total} total</Badge>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search suppliers..."
            className="pl-9"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <Select value={status} onValueChange={v => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="prospect">Prospect</SelectItem>
            <SelectItem value="screened">Screened</SelectItem>
            <SelectItem value="activated">Activated</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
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
                <TableHead>Supplier</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>Reliability</TableHead>
                <TableHead>Quality</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : suppliers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">No suppliers found</TableCell>
                </TableRow>
              ) : suppliers.map(s => (
                <TableRow key={s.supplierId}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{s.supplierName}</p>
                      {s.supplierCode && <p className="text-xs text-muted-foreground">{s.supplierCode}</p>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm capitalize">{s.supplierType?.replace("_", " ")}</span>
                  </TableCell>
                  <TableCell>
                    {s.routingTier ? (
                      <Badge variant="outline" className={tierColors[s.routingTier] ?? ""}>
                        {s.routingTier.replace("_", " ")}
                      </Badge>
                    ) : "—"}
                  </TableCell>
                  <TableCell><ScoreBar score={s.reliabilityScore} /></TableCell>
                  <TableCell><ScoreBar score={s.qualityScore} /></TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[s.onboardingStatus] ?? ""}>
                      {s.onboardingStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {s.onboardingStatus === "prospect" && (
                      <Button size="sm" variant="outline" onClick={() => handleApprove(s.supplierId, "screened")}>Screen</Button>
                    )}
                    {s.onboardingStatus === "screened" && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleApprove(s.supplierId, "activated")}>Activate</Button>
                    )}
                    {s.onboardingStatus === "activated" && (
                      <Button size="sm" variant="destructive" onClick={() => handleApprove(s.supplierId, "suspended")}>Suspend</Button>
                    )}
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
