import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, Sun, Battery, Leaf, CheckCircle2 } from "lucide-react";

export default function CustomerDashboard() {
  return (
    <>
      <header className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-1">Welcome back, John!</h2>
          <p className="text-slate-600">Your solar system is generating power perfectly.</p>
        </div>
        <div className="px-4 py-2 rounded-full glass border-black/10 flex items-center gap-2 text-sm text-green-600 font-medium bg-white">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          System Online
        </div>
      </header>

      {/* Cinematic Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <Card className="glass border-black/10 overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent group-hover:from-yellow-500/20 transition-colors" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <Sun className="w-4 h-4 text-yellow-500" /> Today's Generation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900">24.5 <span className="text-lg font-normal text-slate-600">kWh</span></div>
          </CardContent>
        </Card>

        <Card className="glass border-black/10 overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent group-hover:from-green-500/20 transition-colors" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <Zap className="w-4 h-4 text-green-500" /> Current Power
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900">4.2 <span className="text-lg font-normal text-slate-600">kW</span></div>
          </CardContent>
        </Card>

        <Card className="glass border-black/10 overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent group-hover:from-blue-500/20 transition-colors" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <Battery className="w-4 h-4 text-blue-500" /> Lifetime Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900">$1,450</div>
          </CardContent>
        </Card>

        <Card className="glass border-black/10 overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent group-hover:from-emerald-500/20 transition-colors" />
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-500" /> CO₂ Avoided
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-slate-900">2.4 <span className="text-lg font-normal text-slate-600">Tons</span></div>
          </CardContent>
        </Card>
      </div>

      {/* Installation Journey / Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 glass border-black/10">
          <CardHeader>
            <CardTitle className="text-slate-900">Energy Production (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-72 flex items-end justify-between px-6 pt-10 pb-4">
            {[40, 55, 60, 30, 75, 80, 90].map((h, i) => (
              <div key={i} className="w-[10%] bg-primary/20 hover:bg-primary/40 rounded-t-lg transition-colors relative group" style={{height: `${h}%`}}>
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white px-2 py-1 rounded text-xs text-slate-900 shadow">
                  {h} kWh
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass border-black/10">
          <CardHeader>
            <CardTitle className="text-slate-900">Installation Journey</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 mt-4 relative before:absolute before:inset-0 before:ml-3.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-black/20 before:to-transparent">
              
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-black/10 bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded glass border border-black/10 text-slate-900">
                  <div className="flex justify-between mb-1">
                    <h4 className="font-bold text-sm">Site Survey</h4>
                    <time className="text-xs text-slate-500">Completed</time>
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-black/10 bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded glass border border-black/10 text-slate-900">
                  <div className="flex justify-between mb-1">
                    <h4 className="font-bold text-sm">Quotation</h4>
                    <time className="text-xs text-slate-500">Accepted</time>
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-black/15 bg-primary/20 text-primary shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 animate-pulse">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                </div>
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded glass border border-primary/30 text-slate-900">
                  <div className="flex justify-between mb-1">
                    <h4 className="font-bold text-sm">Installation</h4>
                    <time className="text-xs text-primary">In Progress</time>
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-black/10 bg-slate-100 text-slate-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                  <div className="w-2 h-2 bg-slate-300 rounded-full" />
                </div>
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded bg-white/60 border border-black/5 text-slate-500">
                  <div className="flex justify-between mb-1">
                    <h4 className="font-bold text-sm">Grid Connection</h4>
                    <time className="text-xs">Pending</time>
                  </div>
                </div>
              </div>

            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
