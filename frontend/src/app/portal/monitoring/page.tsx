import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Sun, Cloud, Battery } from "lucide-react";

export default function Monitoring() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 mb-1">System Monitoring</h2>
        <p className="text-slate-500">Real-time telemetry from your microinverters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="col-span-1 md:col-span-2 bg-white border-slate-200 shadow-sm flex flex-col items-center justify-center py-12">
          <div className="relative flex items-center justify-center w-64 h-64 rounded-full border-[8px] border-blue-50">
            <div className="absolute inset-0 rounded-full border-[8px] border-blue-600 border-l-transparent border-b-transparent -rotate-45" />
            <div className="text-center">
              <div className="text-slate-500 text-sm font-medium mb-1">Current Output</div>
              <div className="text-5xl font-bold text-slate-900 tracking-tighter">4.2<span className="text-2xl text-slate-400 font-normal ml-1">kW</span></div>
              <div className="flex items-center justify-center gap-1 mt-2 text-emerald-600 text-xs font-semibold bg-emerald-50 px-2 py-1 rounded-full">
                <Sun className="w-3 h-3" /> Peak Performance
              </div>
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="bg-white border-slate-200 shadow-sm flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Grid Status
                <Cloud className="w-4 h-4 text-slate-300" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">Connected</div>
              <p className="text-xs text-slate-500 mt-1">Exporting 1.2 kW to grid</p>
            </CardContent>
          </Card>
          
          <Card className="bg-white border-slate-200 shadow-sm flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-500 flex items-center justify-between">
                Battery Backup
                <Battery className="w-4 h-4 text-slate-300" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">100%</div>
              <p className="text-xs text-emerald-600 mt-1">Fully charged and ready</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
