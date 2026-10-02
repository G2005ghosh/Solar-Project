import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const DUMMY_REQUESTS = [
  { id: "SR-001", customer: "Alice Johnson", issue: "Inverter offline", status: "Open", date: "Oct 1, 2026" },
  { id: "SR-002", customer: "Bob Smith", issue: "Panel cleaning needed", status: "In Progress", date: "Sep 28, 2026" },
  { id: "SR-003", customer: "Tech Solutions", issue: "Annual inspection", status: "Resolved", date: "Sep 25, 2026" },
];

export default function ServiceRequestsPage() {
  return (
    <div className="p-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Service Requests</h2>
          <p className="text-muted-foreground">Manage and track maintenance and support tickets.</p>
        </div>
        <Button className="rounded-full shadow-md hover:shadow-lg transition-all">+ New Request</Button>
      </header>

      <Card className="border-primary/10 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Active Tickets</CardTitle>
          <div className="w-72">
            <Input placeholder="Search tickets..." className="rounded-full bg-muted/50" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="pb-3 font-medium">Ticket ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Issue</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {DUMMY_REQUESTS.map((req) => (
                  <tr key={req.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                    <td className="py-4 text-sm font-medium">{req.id}</td>
                    <td className="py-4 text-sm">{req.customer}</td>
                    <td className="py-4 text-sm">{req.issue}</td>
                    <td className="py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        req.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                        req.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <Button variant="ghost" size="sm" className="text-primary">View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
