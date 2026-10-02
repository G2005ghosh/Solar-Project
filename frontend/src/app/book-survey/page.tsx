import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function BookSurvey() {
  return (
    <div className="min-h-[calc(100vh-80px)] pt-24 p-8 bg-background flex flex-col items-center justify-center">
      <div className="w-full max-w-xl glass p-8 rounded-3xl shadow-xl">
        <h2 className="text-3xl font-bold mb-2 text-foreground text-center">Book a Site Survey</h2>
        <p className="mb-8 text-muted-foreground text-center">Fill out the details below to schedule an expert visit.</p>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Full Name</label>
            <Input placeholder="John Doe" className="h-12 bg-white/50 border-black/10" />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Email Address</label>
            <Input placeholder="john@example.com" type="email" className="h-12 bg-white/50 border-black/10" />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Property Address</label>
            <Input placeholder="123 Solar Way, Sunnyville" className="h-12 bg-white/50 border-black/10" />
          </div>
          
          <Button className="w-full h-14 text-lg rounded-xl mt-4 text-white">Submit Request</Button>
        </div>
      </div>
    </div>
  );
}
