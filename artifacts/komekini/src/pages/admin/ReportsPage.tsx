import { useListReportSnapshots as useGetReportsSnapshots, useGetGmvTrend as useGetDashboardGmvTrend } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { TrendingUp, Package, Users } from "lucide-react";

export default function ReportsPage() {
  const { data: snapshots, isLoading } = useGetReportsSnapshots({ page: 1 });
  const { data: gmvTrend } = useGetDashboardGmvTrend();

  const snapshotList = snapshots?.data ?? [];
  const trend = gmvTrend ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Reports</h1>

      {trend.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              GMV Trend — Last 7 Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `৳${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => [`৳${v.toLocaleString()}`, "GMV"]} />
                <Bar dataKey="gmv" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Daily Snapshots</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>GMV (BDT)</TableHead>
                <TableHead>Orders Created</TableHead>
                <TableHead>Orders Completed</TableHead>
                <TableHead>RFQs Created</TableHead>
                <TableHead>Buyers Served</TableHead>
                <TableHead>Suppliers Used</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : snapshotList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    No snapshots yet. Generate them via the API.
                  </TableCell>
                </TableRow>
              ) : snapshotList.map(s => (
                <TableRow key={s.snapshotId}>
                  <TableCell className="font-medium">{s.reportDate}</TableCell>
                  <TableCell>৳{Number(s.gmv).toLocaleString()}</TableCell>
                  <TableCell>{s.ordersCreated}</TableCell>
                  <TableCell>{s.ordersCompleted}</TableCell>
                  <TableCell>{s.rfqsCreated}</TableCell>
                  <TableCell>{s.buyersServed}</TableCell>
                  <TableCell>{s.suppliersUsed}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
