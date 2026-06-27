"use client";

import { useState } from "react";
import Dashboard from "@/components/Dashboard";
import InstagramDiscovery from "@/components/InstagramDiscovery";
import WhatsAppGenerator from "@/components/WhatsAppGenerator";
import Tracker from "@/components/Tracker";

const TABS = [
  { id: "discovery", label: "Instagram Discovery", icon: "📸" },
  { id: "whatsapp", label: "WhatsApp Generator", icon: "💬" },
  { id: "tracker", label: "Tracker", icon: "📋" },
];

export default function Home() {
  const [tab, setTab] = useState("discovery");

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Brand header */}
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌿</span>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-50">
            Outreach<span className="text-lime">HQ</span>
          </h1>
        </div>
        <span className="hidden text-xs text-neutral-500 sm:block">
          Local-only · Ethiopian restaurants · Dubai
        </span>
      </header>

      {/* Always-visible dashboard */}
      <Dashboard />

      {/* Tab nav */}
      <nav className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-white/5 bg-card p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              tab === t.id
                ? "bg-lime text-black"
                : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
            }`}
          >
            <span className="mr-1.5" aria-hidden>
              {t.icon}
            </span>
            <span className="hidden sm:inline">{t.label}</span>
            <span className="sm:hidden">{t.label.split(" ")[0]}</span>
          </button>
        ))}
      </nav>

      {/* Active tab */}
      <div key={tab} className="animate-fadeIn">
        {tab === "discovery" && <InstagramDiscovery />}
        {tab === "whatsapp" && <WhatsAppGenerator />}
        {tab === "tracker" && <Tracker />}
      </div>

      <footer className="mt-12 border-t border-white/5 pt-6 text-center text-xs text-neutral-600">
        OutreachHQ runs entirely on your machine. Tracker data is stored in your browser via
        localStorage.
      </footer>
    </main>
  );
}
