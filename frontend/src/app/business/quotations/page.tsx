import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const DUMMY_QUOTES = [
  { id: "QT-201", customer: "Alice Johnson", amount: "$22,500", status: "Sent", expiry: "Oct 15, 2026" },
  { id: "QT-202", customer: "Bob Smith", amount: "$18,000", status: "Accepted", expiry: "Oct 12, 2026" },
  { id: "QT-203", customer: "Charlie Davis", amount: "$145,000", status: "Draft", expiry: "Oct 30, 2026" },
];

export default function QuotationsPage() {
  return (
    <div className="p-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Quotations</h2>
          <p className="text-muted-foreground">Generate and track customer proposals.</p>
        </div>
        <Button className="rounded-full shadow-md hover:shadow-lg transition-all">Create Quote</Button>
      </header>

      <Card className="border-primary/10 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Quotations</CardTitle>
          <div className="w-72">
            <Input placeholder="Search quotes..." className="rounded-full bg-muted/50" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="pb-3 font-medium">Quote ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Valid Until</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {DUMMY_QUOTES.map((quote) => (
                  <tr key={quote.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                    <td className="py-4 text-sm font-medium">{quote.id}</td>
                    <td className="py-4 text-sm">{quote.customer}</td>
                    <td className="py-4 text-sm font-medium">{quote.amount}</td>
                    <td className="py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        quote.status === 'Accepted' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        quote.status === 'Sent' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                      }`}>
                        {quote.status}
                      </span>
                    </td>
                    <td className="py-4 text-sm text-muted-foreground">{quote.expiry}</td>
                    <td className="py-4 text-right space-x-2">
                      <Button variant="outline" size="sm">View PDF</Button>
                      <Button variant="ghost" size="sm" className="text-primary">Edit</Button>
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
