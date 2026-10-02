import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function SolarAIPage() {
  return (
    <div className="p-8 h-[calc(100vh-2rem)] flex flex-col">
      <header className="mb-6">
        <h2 className="text-3xl font-bold tracking-tight">Solar AI</h2>
        <p className="text-muted-foreground">Ask questions about your projects, leads, and financials.</p>
      </header>

      <Card className="flex-1 flex flex-col border-primary/10 shadow-sm overflow-hidden">
        <CardContent className="flex-1 p-6 flex flex-col justify-end bg-muted/10">
          <div className="text-center mb-auto pt-20">
            <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
            </div>
            <h3 className="text-xl font-medium">How can I help you today?</h3>
            <p className="text-muted-foreground mt-2">Try asking: "What is my conversion rate this month?" or "Show me projects in Permitting phase."</p>
          </div>
          
          <div className="flex gap-3 mt-8">
            <Input placeholder="Type your message..." className="flex-1 rounded-full bg-background" />
            <Button className="rounded-full px-6">Send</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
