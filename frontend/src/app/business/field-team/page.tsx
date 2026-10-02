import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const DUMMY_TEAM = [
  { id: "TM-01", name: "Mike Installer", role: "Crew Lead", status: "On Site", location: "123 Solar Ave" },
  { id: "TM-02", name: "Sarah Electric", role: "Electrician", status: "In Transit", location: "Downtown" },
  { id: "TM-03", name: "Tom Roof", role: "Roofer", status: "Available", location: "HQ" },
];

export default function FieldTeamPage() {
  return (
    <div className="p-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Field Team</h2>
          <p className="text-muted-foreground">Manage and track your installation crews.</p>
        </div>
        <Button className="rounded-full shadow-md hover:shadow-lg transition-all">+ Add Team Member</Button>
      </header>

      <Card className="border-primary/10 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Active Crews</CardTitle>
          <div className="w-72">
            <Input placeholder="Search team..." className="rounded-full bg-muted/50" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {DUMMY_TEAM.map((member) => (
              <Card key={member.id} className="shadow-sm border-muted">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold">{member.name}</h3>
                      <p className="text-sm text-muted-foreground">{member.role}</p>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      member.status === 'Available' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}>
                      {member.status}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Current Location:</span> {member.location}
                  </div>
                  <Button variant="outline" className="w-full mt-4">Assign Project</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
