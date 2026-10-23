"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  MessageSquare, 
  Plus, 
  Search, 
  HelpCircle, 
  PhoneCall, 
  Mail, 
  FileText, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Send, 
  X, 
  ChevronRight,
  Headphones,
  Wrench,
  Sun,
  Loader2,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: "Low" | "Medium" | "High";
  status: "Open" | "In Progress" | "Resolved";
  createdAt: string;
  description: string;
  messages: { sender: "user" | "agent"; text: string; time: string }[];
}

const FAQ_ITEMS = [
  {
    q: "How do I track my solar system's live daily power generation?",
    a: "Navigate to 'My System' in your portal sidebar to view real-time inverter telemetry, grid export, and peak daily generation metrics.",
    link: "/portal/monitoring"
  },
  {
    q: "Where can I view my signed EPC agreements and Tier-1 warranties?",
    a: "All AHJ clearance certificates, engineering agreements, and 25-year component warranties are available under 'Documents'.",
    link: "/portal/documents"
  },
  {
    q: "How does PM Surya Ghar or central subsidy disbursement work?",
    a: "Your dedicated ApnaSolar EPC engineer files the DISCOM net-metering synchronization report on your behalf. Subsidies are routed straight to your verified bank account.",
    link: "/portal/projects"
  },
  {
    q: "Need urgent on-site panel maintenance or inverter inspection?",
    a: "You can file a priority service ticket directly through Service Requests to dispatch our certified field lead.",
    link: "/portal/service-requests/new"
  }
];

export default function CustomerHelpSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [search, setSearch] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // New ticket state
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("System Maintenance");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyText, setReplyText] = useState("");

  // Load tickets from sessionStorage / fallback
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("apnasolar_customer_support_tickets");
      if (saved) {
        setTickets(JSON.parse(saved));
      } else {
        setTickets([]);
      }
    } catch {
      setTickets([]);
    }
  }, []);

  const saveTickets = (updated: SupportTicket[]) => {
    setTickets(updated);
    try {
      sessionStorage.setItem("apnasolar_customer_support_tickets", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const now = new Date();
      const newTicket: SupportTicket = {
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        subject: subject.trim(),
        category,
        priority,
        status: "Open",
        createdAt: now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        description: description.trim(),
        messages: [
          {
            sender: "user",
            text: description.trim(),
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          },
          {
            sender: "agent",
            text: "Hello! Our engineering support desk has logged your request. An assigned ApnaSolar specialist will respond within 4 business hours.",
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]
      };

      const updated = [newTicket, ...tickets];
      saveTickets(updated);
      setSelectedTicket(newTicket);
      setShowCreateModal(false);
      setSubject("");
      setDescription("");
      setIsSubmitting(false);
    }, 600);
  };

  const handleSendReply = () => {
    if (!replyText.trim() || !selectedTicket) return;
    const now = new Date();
    const updatedMessages = [
      ...selectedTicket.messages,
      {
        sender: "user" as const,
        text: replyText.trim(),
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];

    const updatedTicket: SupportTicket = {
      ...selectedTicket,
      messages: updatedMessages,
      status: "In Progress"
    };

    const updatedList = tickets.map(t => t.id === selectedTicket.id ? updatedTicket : t);
    saveTickets(updatedList);
    setSelectedTicket(updatedTicket);
    setReplyText("");
  };

  const filteredTickets = tickets.filter(t => 
    t.subject.toLowerCase().includes(search.toLowerCase()) ||
    t.id.toLowerCase().includes(search.toLowerCase()) ||
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8 font-sans pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <Headphones className="w-3.5 h-3.5" /> 24/7 Dedicated Customer Care
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Help & Support</h1>
          <p className="text-slate-500 text-sm mt-1">Get immediate answers, submit technical inquiries, or connect with your project team.</p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/portal/service-requests/new">
            <Button variant="outline" className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl gap-2 font-semibold text-xs shadow-sm">
              <Wrench className="w-4 h-4 text-blue-600" /> Book Field Service
            </Button>
          </Link>
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-xl gap-2 font-semibold text-xs shadow-md shadow-blue-500/20 px-5 py-2.5"
          >
            <Plus className="w-4 h-4" /> Raise Support Ticket
          </Button>
        </div>
      </div>

      {/* Quick Contact & Escalation Channels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="bg-white border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Direct Hotline</div>
              <div className="text-base font-extrabold text-slate-900 mt-0.5">+91 1800 202 8899</div>
              <p className="text-xs text-slate-500 mt-0.5">Mon - Sat, 9:00 AM - 7:00 PM IST</p>
            </div>
          </div>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Assistance</div>
              <div className="text-base font-extrabold text-slate-900 mt-0.5">care@apnasolar.in</div>
              <p className="text-xs text-slate-500 mt-0.5">Guaranteed 4-hour response turnaround</p>
            </div>
          </div>
        </Card>

        <Card className="bg-white border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">AMC & Warranty Care</div>
              <div className="text-base font-extrabold text-slate-900 mt-0.5">Tier-1 Guaranteed</div>
              <p className="text-xs text-slate-500 mt-0.5">25-Yr Linear Yield & Inverter Protection</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Support Workspace: Active Tickets + Knowledge Base */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Support Tickets Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-white border-slate-200/80 rounded-3xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Your Support Inquiries</h3>
                <p className="text-xs text-slate-500">Track and respond to conversations with ApnaSolar customer desk</p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search tickets..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {filteredTickets.length === 0 ? (
              <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl p-6">
                <MessageSquare className="w-10 h-10 mx-auto text-blue-500 opacity-30 mb-2" />
                <p className="font-bold text-slate-700 text-sm">No active support tickets</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
                  Everything is running smoothly! If you ever face an inquiry regarding your generation, billing, or equipment, raise a ticket here.
                </p>
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  size="sm" 
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Open a New Ticket
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredTickets.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className="py-4 px-3 rounded-xl hover:bg-slate-50/80 transition-colors cursor-pointer flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-blue-600">{t.id}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-700">
                          {t.category}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          t.status === 'Resolved' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 truncate">{t.subject}</h4>
                      <p className="text-xs text-slate-500 truncate">{t.description}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs text-slate-400">{t.createdAt}</div>
                      <ChevronRight className="w-4 h-4 text-slate-300 ml-auto mt-1" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* FAQs & Quick Links */}
        <div className="space-y-6">
          <Card className="bg-white border-slate-200/80 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <HelpCircle className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">Frequently Asked</h3>
            </div>

            <div className="space-y-4">
              {FAQ_ITEMS.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100/80 space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">{item.q}</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{item.a}</p>
                  <Link 
                    href={item.link} 
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 pt-1"
                  >
                    Open Feature <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Ticket Details & Chat Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-blue-600">{selectedTicket.id}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-700">
                    {selectedTicket.category}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedTicket.subject}</h3>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-3.5 bg-slate-50/30">
              {selectedTicket.messages.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className={`max-w-[80%] rounded-2xl p-3.5 text-xs ${
                    m.sender === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-xs shadow-xs' 
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs shadow-xs'
                  }`}>
                    {m.text}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">{m.time}</span>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-100 bg-white flex gap-2">
              <input
                type="text"
                placeholder="Type your reply to ApnaSolar support..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
                className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <Button 
                onClick={handleSendReply}
                disabled={!replyText.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Send className="w-3.5 h-3.5 mr-1" /> Reply
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">Open a New Support Ticket</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inverter Error Code F04 or Net-metering Query"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white"
                  >
                    <option value="System Maintenance">System Maintenance</option>
                    <option value="Net Metering & Subsidy">Net Metering & Subsidy</option>
                    <option value="Inverter / Telemetry">Inverter / Telemetry</option>
                    <option value="Billing & Invoicing">Billing & Invoicing</option>
                    <option value="General Question">General Question</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white"
                  >
                    <option value="Low">Low - General query</option>
                    <option value="Medium">Medium - Normal issue</option>
                    <option value="High">High - System offline</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Explain your request or issue in detail..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl text-xs"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold px-5"
                >
                  {isSubmitting ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> Submitting...</>
                  ) : (
                    "Submit Ticket"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}