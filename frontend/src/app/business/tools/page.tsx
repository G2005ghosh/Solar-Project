import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, FileSpreadsheet, Ruler, Sun, Zap } from "lucide-react";

const TOOLS = [
  { name: "Solar Calculator", icon: <Calculator className="w-6 h-6" />, desc: "Estimate production & ROI" },
  { name: "Wire Sizing", icon: <Ruler className="w-6 h-6" />, desc: "Calculate voltage drop" },
  { name: "Shading Analysis", icon: <Sun className="w-6 h-6" />, desc: "Evaluate roof shading" },
  { name: "Battery Sizing", icon: <Zap className="w-6 h-6" />, desc: "Determine storage needs" },
  { name: "Export to CSV", icon: <FileSpreadsheet className="w-6 h-6" />, desc: "Download project data" },
];

export default function AllToolsPage() {
  return (
    <div className="p-8">
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">All Tools</h2>
        <p className="text-muted-foreground">Quick access to essential solar utilities.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {TOOLS.map((tool, i) => (
          <Card key={i} className="hover:border-primary/50 transition-colors cursor-pointer shadow-sm group">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className="p-3 bg-primary/10 text-primary rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                {tool.icon}
              </div>
              <CardTitle className="text-lg">{tool.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{tool.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
