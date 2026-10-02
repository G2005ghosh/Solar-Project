import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function InsightsPage() {
  return (
    <div className="p-8">
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Insights</h2>
        <p className="text-muted-foreground">Analytics and performance metrics.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/10 shadow-sm h-64 flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm">Lead Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground">Chart Placeholder</p>
          </CardContent>
        </Card>
        
        <Card className="border-primary/10 shadow-sm h-64 flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm">Installations by Month</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground">Chart Placeholder</p>
          </CardContent>
        </Card>

        <Card className="border-primary/10 shadow-sm h-64 flex flex-col md:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Revenue Forecast</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground">Chart Placeholder</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
