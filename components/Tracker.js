"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getTracker,
  updateTracker,
  removeFromTracker,
  subscribe,
  STATUSES,
  STATUS_STYLES,
  MONTHLY_VALUE_PER_CLIENT,
} from "@/lib/store";
import { EmptyState } from "./ui";
import { useToast } from "./Toast";

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d)) return "—";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(iso) {
  if (!iso) return false;
  const d = new Date(iso);
  if (isNaN(d)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
}

export default function Tracker() {
  const { toast } = useToast();
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [confFilter, setConfFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const refresh = () => setRows(getTracker());
    refresh();
    const unsub = subscribe(refresh);
    window.addEventListener("storage", refresh);
    return () => {
      unsub();
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (sourceFilter !== "All" && r.source !== sourceFilter) return false;
      if (confFilter !== "All" && r.confidence !== confFilter) return false;
      if (search && !(r.name || "").toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [rows, statusFilter, sourceFilter, confFilter, search]);

  const closedWon = rows.filter((r) => r.status === "Closed Won").length;
  const mrr = closedWon * MONTHLY_VALUE_PER_CLIENT;

  function exportCsv() {
    const headers = [
      "Restaurant",
      "Phone",
      "Instagram",
      "Source",
      "Confidence",
      "Platform",
      "Status",
      "Notes",
      "Date Added",
      "Follow Up",
      "Area",
    ];
    const escape = (v) => `"${(v ?? "").toString().replace(/"/g, '""')}"`;
    const lines = [headers.join(",")];
    filtered.forEach((r) => {
      lines.push(
        [
          r.name,
          r.phone,
          r.instagram,
          r.source,
          r.confidence,
          r.platform,
          r.status,
          r.notes,
          fmtDate(r.dateAdded),
          r.followUpDate,
          r.area,
        ]
          .map(escape)
          .join(",")
      );
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `outreachhq-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported CSV");
  }

  const SELECT = "rounded-lg bg-black/40 border border-white/10 px-2 py-1.5 text-sm text-neutral-200 outline-none focus:border-lime/50";

  return (
    <div>
      <div className="card mb-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-neutral-50">Outreach Tracker</h2>
            <p className="mt-1 text-sm text-neutral-400">
              {rows.length} lead{rows.length === 1 ? "" : "s"} · auto-populated from every tab.
            </p>
          </div>
          <button onClick={exportCsv} disabled={filtered.length === 0} className="btn-ghost">
            ⬇ Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-wrap gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name…"
            className="input max-w-xs"
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={SELECT}>
            <option>All</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className={SELECT}>
            <option>All</option>
            <option>AI Discovery</option>
            <option>Manual</option>
          </select>
          <select value={confFilter} onChange={(e) => setConfFilter(e.target.value)} className={SELECT}>
            <option>All</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon="📋"
          title="Your tracker is empty"
          hint="Add leads from the Instagram Discovery, Google Maps, or Combined Search tabs and they'll appear here."
        />
      ) : filtered.length === 0 ? (
        <EmptyState icon="🫙" title="No leads match these filters" hint="Adjust or clear the filters above." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wide text-neutral-500">
                <th className="p-3">Restaurant</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Instagram</th>
                <th className="p-3">Source</th>
                <th className="p-3">Conf.</th>
                <th className="p-3">Platform</th>
                <th className="p-3">Status</th>
                <th className="p-3">Notes</th>
                <th className="p-3">Added</th>
                <th className="p-3">Follow up</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-white/5 align-top hover:bg-white/[0.02]">
                  <td className="p-3 font-medium text-neutral-100">
                    {r.name}
                    {r.area && <div className="text-xs font-normal text-neutral-500">{r.area}</div>}
                  </td>
                  <td className="p-3 text-neutral-300">{r.phone || "—"}</td>
                  <td className="p-3">
                    {r.instagram ? (
                      <a
                        href={`https://instagram.com/${r.instagram.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lime hover:underline"
                      >
                        {r.instagram.startsWith("@") ? r.instagram : `@${r.instagram}`}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3 text-neutral-300">{r.source}</td>
                  <td className="p-3 text-neutral-300">{r.confidence}</td>
                  <td className="p-3">
                    <select
                      value={r.platform}
                      onChange={(e) => updateTracker(r.id, { platform: e.target.value })}
                      className={SELECT}
                    >
                      <option>Instagram</option>
                      <option>WhatsApp</option>
                      <option>Both</option>
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={r.status}
                      onChange={(e) => updateTracker(r.id, { status: e.target.value })}
                      className={`rounded-full border px-2 py-1 text-xs font-medium outline-none ${
                        STATUS_STYLES[r.status] || ""
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} className="bg-card text-neutral-200">
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <input
                      defaultValue={r.notes}
                      onBlur={(e) => {
                        if (e.target.value !== r.notes) updateTracker(r.id, { notes: e.target.value });
                      }}
                      placeholder="Add note…"
                      className="w-40 rounded-md bg-black/30 border border-white/10 px-2 py-1 text-xs text-neutral-200 outline-none focus:border-lime/50"
                    />
                  </td>
                  <td className="p-3 text-neutral-400">{fmtDate(r.dateAdded)}</td>
                  <td className="p-3">
                    <input
                      type="date"
                      value={r.followUpDate || ""}
                      onChange={(e) => updateTracker(r.id, { followUpDate: e.target.value })}
                      className={`rounded-md border px-2 py-1 text-xs outline-none ${
                        isOverdue(r.followUpDate) && r.status !== "Closed Won" && r.status !== "Closed Lost"
                          ? "border-lime bg-lime/15 text-lime"
                          : "border-white/10 bg-black/30 text-neutral-300"
                      }`}
                    />
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => {
                        removeFromTracker(r.id);
                        toast("Lead removed");
                      }}
                      className="text-neutral-600 hover:text-red-400"
                      title="Remove"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Revenue calculator */}
      <div className="mt-5 rounded-xl border border-lime/40 bg-lime/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-lime">Revenue calculator</div>
            <div className="mt-1 text-sm text-neutral-300">
              {closedWon} Closed Won × ${MONTHLY_VALUE_PER_CLIENT} = monthly recurring revenue
            </div>
          </div>
          <div className="text-3xl font-bold text-lime">${mrr.toLocaleString()}<span className="text-base text-neutral-400">/mo</span></div>
        </div>
      </div>
    </div>
  );
}
