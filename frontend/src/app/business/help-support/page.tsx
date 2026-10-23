"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Search,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  MessageSquarePlus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  Paperclip,
  LifeBuoy,
  BookOpen,
  Headphones,
  Mail,
  ChevronDown,
} from "lucide-react";

/* ─── Types ─── */
interface SupportRequest {
  id: string;
  subject: string;
  category: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "In Progress" | "Awaiting Reply" | "Resolved" | "Closed";
  createdAt: string;
  updatedAt: string;
  description: string;
  messages: RequestMessage[];
}

interface RequestMessage {
  id: string;
  sender: "user" | "support";
  text: string;
  timestamp: string;
}

/* ─── Constants ─── */
const STORAGE_KEY = "apnasolar_support_requests";

const CATEGORIES = [
  "Account & Billing",
  "Project Management",
  "Technical Issue",
  "Feature Request",
  "Finance & Invoicing",
  "Field Operations",
  "Integration & API",
  "General Inquiry",
];

const PRIORITY_STYLES: Record<string, string> = {
  Low: "bg-slate-100 text-slate-600 border-slate-200",
  Medium: "bg-blue-50 text-blue-700 border-blue-200",
  High: "bg-amber-50 text-amber-700 border-amber-200",
  Critical: "bg-red-50 text-red-700 border-red-200",
};

const STATUS_COLORS: Record<string, string> = {
  Open: "bg-blue-50 text-blue-700 border-blue-200",
  "In Progress": "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Awaiting Reply": "bg-amber-50 text-amber-700 border-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Closed: "bg-slate-100 text-slate-500 border-slate-200",
};

const STATUS_OPTIONS = ["All requests", "Open", "In Progress", "Awaiting Reply", "Resolved", "Closed"];

function genId() {
  return `SR-${Date.now().toString(36).toUpperCase()}`;
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "Open": return <AlertCircle className="w-3 h-3" />;
    case "In Progress": return <Loader2 className="w-3 h-3" />;
    case "Awaiting Reply": return <Clock className="w-3 h-3" />;
    case "Resolved":
    case "Closed": return <CheckCircle2 className="w-3 h-3" />;
    default: return <Clock className="w-3 h-3" />;
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HelpSupportPage() {
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All requests");
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<SupportRequest | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 5;

  // New request form
  const [newSubject, setNewSubject] = useState("");
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [newPriority, setNewPriority] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [newDescription, setNewDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Conversation reply
  const [replyText, setReplyText] = useState("");

  // Ref to always access latest requests
  const requestsRef = useRef(requests);
  requestsRef.current = requests;

  const persist = useCallback((updated: SupportRequest[]) => {
    setRequests(updated);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        setRequests(JSON.parse(saved));
      }
    });
  }, []);

  // Filtering
  const filtered = requests.filter((r) => {
    const matchesSearch =
      search.trim() === "" ||
      r.subject.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All requests" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  // Create new request
  const handleCreateRequest = () => {
    if (!newSubject.trim() || !newDescription.trim()) return;
    setIsSubmitting(true);

    setTimeout(() => {
      const now = new Date().toISOString();
      const newReq: SupportRequest = {
        id: genId(),
        subject: newSubject.trim(),
        category: newCategory,
        priority: newPriority,
        status: "Open",
        createdAt: now,
        updatedAt: now,
        description: newDescription.trim(),
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: "user",
            text: newDescription.trim(),
            timestamp: now,
          },
        ],
      };
      persist([newReq, ...requestsRef.current]);
      setNewSubject("");
      setNewCategory(CATEGORIES[0]);
      setNewPriority("Medium");
      setNewDescription("");
      setShowNewModal(false);
      setIsSubmitting(false);
    }, 600);
  };

  // Send reply in conversation
  const handleSendReply = () => {
    if (!replyText.trim() || !selectedRequest) return;
    const reqId = selectedRequest.id;
    const msgText = replyText.trim();
    setReplyText("");

    const now = new Date().toISOString();
    const newMsg: RequestMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: msgText,
      timestamp: now,
    };

    const updated = requestsRef.current.map((r) =>
      r.id === reqId
        ? {
            ...r,
            messages: [...r.messages, newMsg],
            updatedAt: now,
            status: (r.status === "Awaiting Reply" ? "Open" : r.status) as SupportRequest["status"],
          }
        : r
    );
    persist(updated);

    const updatedReq = updated.find((r) => r.id === reqId);
    if (updatedReq) setSelectedRequest(updatedReq);

    // Simulate auto-reply after 2s
    setTimeout(() => {
      const autoReply: RequestMessage = {
        id: `msg-${Date.now()}-auto`,
        sender: "support",
        text: "Thank you for your message. Our support team has been notified and will respond shortly. Typical response time is within 2 business hours.",
        timestamp: new Date().toISOString(),
      };

      const latest = requestsRef.current.map((r) =>
        r.id === reqId
          ? {
              ...r,
              messages: [...r.messages, autoReply],
              updatedAt: new Date().toISOString(),
              status: "In Progress" as const,
            }
          : r
      );
      persist(latest);

      setSelectedRequest((prev) =>
        prev && prev.id === reqId
          ? { ...prev, messages: [...prev.messages, autoReply], status: "In Progress" }
          : prev
      );
    }, 2000);
  };

  // Close request
  const handleCloseRequest = (req: SupportRequest) => {
    const now = new Date().toISOString();
    const updated = requestsRef.current.map((r) =>
      r.id === req.id ? { ...r, status: "Closed" as const, updatedAt: now } : r
    );
    persist(updated);
    if (selectedRequest?.id === req.id) {
      setSelectedRequest({ ...req, status: "Closed", updatedAt: now });
    }
  };

  // Refresh
  const handleRefresh = () => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) setRequests(JSON.parse(saved));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      {/* ─── Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <LifeBuoy className="w-3.5 h-3.5" /> HERE TO HELP
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Help &amp; Support</h1>
          <p className="text-slate-500 text-sm mt-1">
            Get help with your account, billing, or a task. Your conversation stays here.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 h-9 w-9 p-0"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => setShowNewModal(true)}
            className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full gap-2 font-semibold text-sm px-6 py-2 shadow-md shadow-blue-500/20"
          >
            <Plus className="w-4 h-4" /> New Request
          </Button>
        </div>
      </div>

      {/* ─── Quick Help Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: <BookOpen className="w-5 h-5" />, title: "Knowledge Base", desc: "Browse articles and guides", color: "bg-indigo-50 text-indigo-600" },
          { icon: <Headphones className="w-5 h-5" />, title: "Live Chat", desc: "Chat with our support team", color: "bg-emerald-50 text-emerald-600" },
          { icon: <Mail className="w-5 h-5" />, title: "Email Support", desc: "support@apnasolar.io", color: "bg-amber-50 text-amber-600" },
        ].map((card, i) => (
          <Card key={i} className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group p-5">
            <div className="flex items-start gap-4">
              <div className={`w-11 h-11 rounded-2xl ${card.color} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                {card.icon}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{card.desc}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* ─── Search & Filter Row ─── */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex-1 relative">
          <label className="block text-xs font-bold text-slate-600 mb-1.5">Search requests</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Subject, request number or category"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
            />
          </div>
        </div>
        <div className="w-52">
          <label className="block text-xs font-bold text-slate-600 mb-1.5">Status</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all cursor-pointer"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* ─── Request Count ─── */}
      <p className="text-sm text-slate-500 font-semibold">{filtered.length} request{filtered.length !== 1 ? "s" : ""}</p>

      {/* ─── Requests List ─── */}
      {filtered.length === 0 ? (
        <Card className="bg-slate-50/80 border-slate-200/80 rounded-2xl p-6 text-center">
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
              <MessageSquarePlus className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-500">No requests match this view.</p>
            <p className="text-xs text-slate-400">Create a new request to get help from our support team.</p>
            <Button
              onClick={() => setShowNewModal(true)}
              className="mt-2 bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full gap-2 font-semibold text-sm px-5 py-2 shadow-md shadow-blue-500/20"
            >
              <Plus className="w-4 h-4" /> New Request
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {paginated.map((req) => (
            <Card
              key={req.id}
              onClick={() => setSelectedRequest(req)}
              className="bg-white border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-[11px] font-mono font-bold text-slate-400">{req.id}</span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_COLORS[req.status] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
                      <StatusIcon status={req.status} /> {req.status}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${PRIORITY_STYLES[req.priority] || ""}`}>
                      {req.priority}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">{req.subject}</h4>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{req.category} · Updated {formatDate(req.updatedAt)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <MessageSquarePlus className="w-3 h-3" /> {req.messages.length}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs rounded-lg border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
                    onClick={(e) => { e.stopPropagation(); setSelectedRequest(req); }}
                  >
                    View
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ─── Pagination ─── */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="rounded-xl border-slate-200 text-slate-600 text-xs font-semibold gap-1 disabled:opacity-40"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Previous
        </Button>
        <span className="text-xs text-slate-500 font-semibold">
          {filtered.length > 0 ? `${(page - 1) * perPage + 1}–${Math.min(page * perPage, filtered.length)}` : "0"} of {filtered.length}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="rounded-xl border-slate-200 text-slate-600 text-xs font-semibold gap-1 disabled:opacity-40"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          NEW REQUEST MODAL
         ══════════════════════════════════════════════════════════════════ */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setShowNewModal(false)}>
          <div
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 pb-4 border-b border-slate-100">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold mb-1">
                  <Sparkles className="w-3 h-3" /> NEW SUPPORT REQUEST
                </div>
                <h2 className="text-lg font-bold text-slate-900">Create a New Request</h2>
              </div>
              <button onClick={() => setShowNewModal(false)} className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              {/* Subject */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Subject *</label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Brief summary of your issue"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                />
              </div>

              {/* Category & Priority */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Priority</label>
                  <div className="flex gap-1.5">
                    {(["Low", "Medium", "High", "Critical"] as const).map((p) => (
                      <button
                        key={p}
                        onClick={() => setNewPriority(p)}
                        className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition-all ${
                          newPriority === p
                            ? p === "Low" ? "bg-slate-800 text-white border-slate-800"
                            : p === "Medium" ? "bg-blue-600 text-white border-blue-600"
                            : p === "High" ? "bg-amber-500 text-white border-amber-500"
                            : "bg-red-600 text-white border-red-600"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Description *</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe your issue in detail. Include steps to reproduce, expected behavior, etc."
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                />
              </div>

              {/* Attachment hint */}
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Paperclip className="w-3.5 h-3.5" /> Attachments can be added after creating the request.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 pt-4 border-t border-slate-100">
              <Button variant="outline" onClick={() => setShowNewModal(false)} className="rounded-xl border-slate-200 text-slate-600 font-semibold text-sm">
                Cancel
              </Button>
              <Button
                onClick={handleCreateRequest}
                disabled={!newSubject.trim() || !newDescription.trim() || isSubmitting}
                className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-full gap-2 font-semibold text-sm px-6 shadow-md shadow-blue-500/20 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
                ) : (
                  <><Send className="w-4 h-4" /> Submit Request</>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          REQUEST DETAIL / CONVERSATION MODAL
         ══════════════════════════════════════════════════════════════════ */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setSelectedRequest(null)}>
          <div
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Detail Header */}
            <div className="flex items-center justify-between p-6 pb-4 border-b border-slate-100 shrink-0">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[11px] font-mono font-bold text-slate-400">{selectedRequest.id}</span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_COLORS[selectedRequest.status] || ""}`}>
                    <StatusIcon status={selectedRequest.status} /> {selectedRequest.status}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${PRIORITY_STYLES[selectedRequest.priority] || ""}`}>
                    {selectedRequest.priority}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 truncate">{selectedRequest.subject}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{selectedRequest.category} · Created {formatDate(selectedRequest.createdAt)}</p>
              </div>
              <button onClick={() => setSelectedRequest(null)} className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors ml-4 shrink-0">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Conversation Thread */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {selectedRequest.messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl p-4 ${
                    msg.sender === "user"
                      ? "bg-[#1C64F2] text-white rounded-br-md"
                      : "bg-slate-100 text-slate-900 rounded-bl-md"
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <p className={`text-[10px] mt-2 ${msg.sender === "user" ? "text-blue-200" : "text-slate-400"}`}>
                      {msg.sender === "user" ? "You" : "ApnaSolar Support"} · {formatDate(msg.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Reply Input + Actions */}
            <div className="p-6 pt-4 border-t border-slate-100 shrink-0">
              {selectedRequest.status !== "Closed" ? (
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type your reply..."
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendReply(); }
                      }}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      onClick={handleSendReply}
                      disabled={!replyText.trim()}
                      className="bg-[#1C64F2] hover:bg-blue-700 text-white rounded-xl h-10 w-10 p-0 shadow-md shadow-blue-500/20 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCloseRequest(selectedRequest)}
                      className="rounded-xl border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 text-[10px] font-bold h-8 px-2"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 bg-slate-100 px-4 py-2 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> This request has been closed.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}