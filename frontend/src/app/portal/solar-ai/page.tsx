"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, Sparkles, Radio, ArrowLeft, Lightbulb } from "lucide-react";
import Link from "next/link";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
}

export default function CustomerSolarAIPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      role: "ai",
      content: "Hello! I'm your ApnaSolar Customer AI assistant. I can help analyze your rooftop generation, estimate monthly electricity savings, explain net metering with your DISCOM, or answer questions about your solar panels and inverters. What would you like to know?"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const quickPrompts = [
    "How much money am I saving with my rooftop solar?",
    "How does DISCOM net metering work for my surplus power?",
    "When is peak solar generation during the day?",
    "How often should I clean my solar panels?"
  ];

  const messageIdRef = useRef(1);

  const handleSend = useCallback((textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    const nextId = messageIdRef.current++;
    const userMessage: Message = {
      id: `msg-${nextId}`,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      let aiReply = "Your solar system is operating with high efficiency! If you need specific metrics on your inverter or monthly DISCOM adjustment, I can pull your latest telemetry logs.";

      const lower = text.toLowerCase();
      if (lower.includes("saving") || lower.includes("money") || lower.includes("bill")) {
        aiReply = "Based on your 7-day average generation of ~24.5 kWh/day and an electricity tariff of ₹7.50/unit, your rooftop system is saving you approximately ₹5,500 – ₹6,200 per month on your electricity bills!";
      } else if (lower.includes("net metering") || lower.includes("discom") || lower.includes("export")) {
        aiReply = "Under your state DISCOM's net metering regulations, surplus solar electricity generated during sunny afternoons is automatically exported to the grid via your bi-directional smart meter. These exported units offset your grid consumption during the night.";
      } else if (lower.includes("peak") || lower.includes("generation") || lower.includes("time")) {
        aiReply = "Peak solar generation generally occurs between 11:30 AM and 2:30 PM, when solar irradiance is at its maximum. Scheduling heavy appliances like washing machines or EV charging during this window maximizes your self-consumption!";
      } else if (lower.includes("clean") || lower.includes("maintenance") || lower.includes("wash")) {
        aiReply = "We recommend gentle water rinsing once every 2–4 weeks early in the morning before panels get hot. Keeping them dust-free preserves up to 5–12% more energy yield.";
      }

      const replyId = messageIdRef.current++;
      const aiMessage: Message = {
        id: `msg-${replyId}`,
        role: "ai",
        content: aiReply,
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1200);
  }, [inputValue]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/80 border border-blue-200/70 text-blue-700 text-xs font-bold mb-2 shadow-xs">
            <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>Solar AI Assistant</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            Solar AI <Sparkles className="w-7 h-7 text-blue-600" />
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Intelligent assistant for your rooftop solar system, energy savings, and net metering.
          </p>
        </div>

        <Link href="/portal">
          <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-semibold text-xs transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
        </Link>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-[28px] border border-slate-200/90 shadow-sm flex flex-col h-[640px] overflow-hidden relative">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-5 scroll-smooth bg-slate-50/40">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex items-end gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center border shadow-sm ${
                  msg.role === "user" 
                    ? "bg-slate-100 border-slate-200 text-slate-700" 
                    : "bg-blue-600 border-blue-700 text-white"
                }`}>
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className={`max-w-[80%] px-5 py-3.5 text-sm shadow-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-[22px] rounded-br-sm"
                    : "bg-white border border-slate-200/80 text-slate-800 rounded-[22px] rounded-bl-sm"
                }`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-end gap-3"
            >
              <div className="w-9 h-9 shrink-0 rounded-full bg-blue-600 border border-blue-700 text-white flex items-center justify-center shadow-sm">
                <Radio className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-white border border-slate-200/80 rounded-[22px] rounded-bl-sm px-5 py-3.5 flex items-center gap-1.5 shadow-xs">
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} className="w-2 h-2 rounded-full bg-blue-600" />
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 rounded-full bg-blue-600" />
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} className="w-2 h-2 rounded-full bg-blue-600" />
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-6 py-3 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-[11px] font-bold text-slate-400 shrink-0">Try asking:</span>
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(prompt)}
              className="whitespace-nowrap px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-xs font-medium border border-slate-200/70 transition-colors shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <div className="p-4 bg-white border-t border-slate-100">
          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative flex items-center">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Solar AI about savings, generation, inverters or net metering..."
              className="w-full pl-5 pr-14 py-3.5 bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm text-slate-900 transition-all shadow-xs placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="absolute right-2 p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className="text-center mt-2.5 text-[11px] text-slate-400">
            Solar AI is tuned for rooftop solar telemetry, DISCOM tariffs, and maintenance insights.
          </p>
        </div>
      </div>
    </div>
  );
}
