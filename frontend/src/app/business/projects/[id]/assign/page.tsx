"use client";

import React, { useState } from "react";
import { UserPlus, HardHat, Wrench, ShieldCheck, Mail, Phone } from "lucide-react";

export default function AssignPage() {
  const [team, setTeam] = useState([
    { id: 1, name: "Marcus Reed", role: "Project Manager", email: "marcus.r@apnasolar.com", phone: "555-0102", icon: ShieldCheck, color: "text-purple-600", bg: "bg-purple-100 dark:bg-purple-500/20" },
    { id: 2, name: "Alice Lindholm", role: "Lead Engineer", email: "alice.l@apnasolar.com", phone: "555-0199", icon: Wrench, color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-500/20" },
    { id: 3, name: "John Smith", role: "Master Electrician", email: "john.s@apnasolar.com", phone: "555-0144", icon: HardHat, color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-500/20" },
  ]);

  const handleAddMember = () => {
    const name = prompt("Enter the new team member's name:");
    if (!name) return;
    const role = prompt("Enter their role (e.g., Installer, Inspector):") || "Installer";
    
    setTeam([...team, {
      id: Date.now(),
      name,
      role,
      email: `${name.split(' ')[0].toLowerCase()}@apnasolar.com`,
      phone: "555-0000",
      icon: UserPlus,
      color: "text-emerald-600",
      bg: "bg-emerald-100 dark:bg-emerald-500/20"
    }]);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Project Roster & Assignments</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage the crew and staff assigned to this installation.</p>
        </div>
        <button 
          onClick={handleAddMember}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Assign Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {team.map((member) => (
          <div key={member.id} className="bg-white dark:bg-slate-900 rounded-[24px] p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center text-center hover:shadow-md transition-shadow group">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${member.bg}`}>
              <member.icon className={`w-8 h-8 ${member.color}`} />
            </div>
            <h4 className="font-bold text-lg text-slate-900 dark:text-white">{member.name}</h4>
            <span className="text-sm font-semibold text-slate-500 mb-4">{member.role}</span>
            
            <div className="w-full space-y-2 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
              <a href={`mailto:${member.email}`} className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors">
                <Mail className="w-4 h-4" /> Email
              </a>
              <a href={`tel:${member.phone}`} className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors">
                <Phone className="w-4 h-4" /> {member.phone}
              </a>
            </div>
          </div>
        ))}
        
        {/* Empty Slot */}
        <div 
          onClick={handleAddMember}
          className="bg-slate-50/50 dark:bg-slate-900/50 rounded-[24px] p-6 border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer min-h-[280px]"
        >
          <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center mb-4 shadow-sm">
            <UserPlus className="w-8 h-8 text-slate-400" />
          </div>
          <h4 className="font-bold text-slate-600 dark:text-slate-300">Add Team Member</h4>
          <span className="text-sm text-slate-400 mt-1">Assign an installer or engineer</span>
        </div>
      </div>
    </div>
  );
}
