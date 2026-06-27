"use client";

import { useEffect, useState } from "react";
import { getTracker, subscribe, MONTHLY_VALUE_PER_CLIENT } from "@/lib/store";

function isToday(iso) {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function Stat({ label, value, highlight }) {
  return (
    <div
      className={`card card-hover p-4 ${
        highlight ? "border-lime/50 shadow-[0_0_0_1px_rgba(132,204,22,0.25)]" : ""
      }`}
    >
      <div className="text-xs uppercase tracking-wide text-neutral-500">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${highlight ? "text-lime" : "text-neutral-100"}`}>
        {value}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const refresh = () => setRows(getTracker());
    refresh();
    const unsub = subscribe(refresh);
    window.addEventListener("outreachhq:change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      unsub();
      window.removeEventListener("outreachhq:change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const total = rows.length;
  const dmed = rows.filter((r) =>
    ["DM Sent", "Replied", "Call Scheduled", "Closed Won", "Closed Lost"].includes(r.status)
  ).length;
  const replied = rows.filter((r) =>
    ["Replied", "Call Scheduled", "Closed Won"].includes(r.status)
  ).length;
  const closed = rows.filter((r) => r.status === "Closed Won").length;
  const conversion = total > 0 ? Math.round((closed / total) * 100) : 0;
  const mrr = closed * MONTHLY_VALUE_PER_CLIENT;

  const followUpsToday = rows.filter(
    (r) => isToday(r.followUpDate) && r.status !== "Closed Won" && r.status !== "Closed Lost"
  );

  return (
    <div className="mb-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Discovered" value={total} />
        <Stat label="DMed" value={dmed} />
        <Stat label="Replied" value={replied} />
        <Stat label="Closed" value={closed} />
        <Stat label="Conversion" value={`${conversion}%`} />
        <Stat label="MRR" value={`$${mrr.toLocaleString()}`} highlight={mrr > 0} />
      </div>

      <div
        className={`mt-3 rounded-lg border px-4 py-2.5 text-sm ${
          followUpsToday.length > 0
            ? "border-lime/50 bg-lime/10 text-lime"
            : "border-white/5 bg-card text-neutral-500"
        }`}
      >
        {followUpsToday.length > 0 ? (
          <span>
            <span className="font-semibold">⏰ Follow up due today:</span>{" "}
            {followUpsToday.map((r) => r.name).join(", ")}
          </span>
        ) : (
          <span>No follow-ups due today.</span>
        )}
      </div>
    </div>
  );
}
