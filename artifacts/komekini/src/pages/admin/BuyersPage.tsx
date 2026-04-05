import { useState } from "react";
import { useListBuyers as useGetBuyers, useApproveBuyer } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, UserCheck, UserX, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  activated: "bg-green-100 text-green-700 border-green-200",
  screened: "bg-blue-100 text-blue-700 border-blue-200",
  prospect: "bg-amber-100 text-amber-700 border-amber-200",
  suspended: "bg-red-100 text-red-700 border-red-200",
};

export default function BuyersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useGetBuyers({
    search: search || undefined,
    status: status !== "all" ? status : undefined,
    page,
    limit: 20,
  });

  const approveMutation = useApproveBuyer();

  const handleApprove = async (buyerId: number, newStatus: string) => {
    try {
      await approveMutation.mutateAsync({ buyerId, data: { status: newStatus } });
      toast.success(`Buyer ${newStatus}`);
      refetch();
    } catch {
      toast.error("Failed to update buyer status");
    }
  };

  const buyers = data?.data ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Buyers</h1>
        <Badge variant="outline" className="text-sm">{total} total</Badge>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search buyers..."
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
                <TableHead>Business</TableHead>
                <TableHead>Segment</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : buyers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">No buyers found</TableCell>
                </TableRow>
              ) : buyers.map(buyer => (
                <TableRow key={buyer.buyerId}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{buyer.businessName}</p>
                      {buyer.buyerCode && <p className="text-xs text-muted-foreground">{buyer.buyerCode}</p>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="capitalize text-sm">{buyer.segmentType?.replace("_", " ")}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{buyer.zoneName ?? "—"}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm">{buyer.primaryContactName}</p>
                      <p className="text-xs text-muted-foreground">{buyer.primaryContactPhone}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[buyer.onboardingStatus] ?? ""}>
                      {buyer.onboardingStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {buyer.onboardingStatus === "prospect" && (
                        <Button size="sm" variant="outline" onClick={() => handleApprove(buyer.buyerId, "screened")}>
                          Screen
                        </Button>
                      )}
                      {buyer.onboardingStatus === "screened" && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleApprove(buyer.buyerId, "activated")}>
                          <UserCheck className="w-4 h-4 mr-1" /> Activate
                        </Button>
                      )}
                      {buyer.onboardingStatus === "activated" && (
                        <Button size="sm" variant="destructive" onClick={() => handleApprove(buyer.buyerId, "suspended")}>
                          <UserX className="w-4 h-4 mr-1" /> Suspend
                        </Button>
                      )}
                    </div>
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
