import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function DesignerPage() {
  return (
    <div className="p-8 h-[calc(100vh-2rem)] flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Site Designer</h2>
          <p className="text-muted-foreground">Plan panel layouts and estimate production.</p>
        </div>
        <div className="flex gap-3">
          <Input placeholder="Enter an address to begin..." className="w-96 rounded-full bg-muted/50" />
          <Button className="rounded-full shadow-md">Search</Button>
        </div>
      </header>

      <Card className="flex-1 border-primary/10 shadow-sm flex flex-col overflow-hidden">
        <CardContent className="flex-1 p-0 flex items-center justify-center bg-muted/30 relative">
          {/* Dummy Map Placeholder */}
          <div className="absolute inset-0 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=37.7749,-122.4194&zoom=18&size=800x600&maptype=satellite&key=YOUR_API_KEY_HERE')] bg-cover bg-center opacity-20 dark:opacity-10 grayscale mix-blend-overlay"></div>
          
          <div className="z-10 text-center max-w-md p-8 bg-background/80 backdrop-blur-sm rounded-xl border shadow-lg">
            <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" y1="3" x2="9" y2="18"></line><line x1="15" y1="6" x2="15" y2="21"></line></svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Ready to Design</h3>
            <p className="text-muted-foreground mb-6">Enter an address in the search bar above to load satellite imagery and start drawing your solar arrays.</p>
            <Button variant="outline" className="w-full">Load Example Project</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
