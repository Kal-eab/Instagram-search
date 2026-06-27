"use client";

import { useMemo, useState } from "react";
import RestaurantCard from "./RestaurantCard";
import { LoadingDots, EmptyState, HashtagChip } from "./ui";
import { getTracker } from "@/lib/store";
import { useToast } from "./Toast";

const FILTERS = ["All", "High Confidence", "Medium Confidence", "Not Yet Contacted"];

export default function InstagramDiscovery() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  async function runSearch() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/discover", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Something went wrong.");
        toast(json.error || "Search failed", "error");
        return;
      }
      setData(json);
      toast(`Found ${json.restaurants?.length || 0} restaurants`);
    } catch (e) {
      setError("Network error. Is the dev server running?");
      toast("Network error", "error");
    } finally {
      setLoading(false);
    }
  }

  const restaurants = data?.restaurants || [];

  const filtered = useMemo(() => {
    if (filter === "All") return restaurants;
    if (filter === "High Confidence")
      return restaurants.filter((r) => (r.confidence || "").toLowerCase() === "high");
    if (filter === "Medium Confidence")
      return restaurants.filter((r) => (r.confidence || "").toLowerCase() === "medium");
    if (filter === "Not Yet Contacted") {
      const tracked = new Set(getTracker().map((t) => (t.name || "").toLowerCase()));
      return restaurants.filter((r) => !tracked.has((r.name || "").toLowerCase()));
    }
    return restaurants;
  }, [restaurants, filter]);

  return (
    <div>
      {/* Header / search button */}
      <div className="card mb-6 flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-neutral-50">Instagram Discovery</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Claude reasons over Habesha hashtag communities to surface likely Ethiopian restaurants
            in Dubai — no scraping involved.
          </p>
        </div>
        <button onClick={runSearch} disabled={loading} className="btn-lime whitespace-nowrap">
          {loading ? "Researching…" : "🔎 Search Ethiopian Restaurants Dubai"}
        </button>
      </div>

      {/* Filters */}
      {restaurants.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                filter === f
                  ? "border-lime bg-lime text-black"
                  : "border-white/10 bg-white/5 text-neutral-300 hover:border-lime/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Body */}
      {loading ? (
        <LoadingDots message="Claude is researching Ethiopian restaurants in Dubai… analyzing hashtag communities and naming patterns." />
      ) : error ? (
        <EmptyState
          icon="⚠️"
          title="Couldn't complete the search"
          hint={error}
        />
      ) : !data ? (
        <EmptyState
          icon="🍽️"
          title="Ready when you are"
          hint="Click “Search Ethiopian Restaurants Dubai” and Claude will generate a research dossier of likely restaurants, handles, and ready-to-send outreach messages."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🫙"
          title="No restaurants match this filter"
          hint="Try switching back to “All”."
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            {filtered.map((r, i) => (
              <RestaurantCard key={`${r.name}-${i}`} r={r} />
            ))}
          </div>

          {/* Bottom intelligence sections */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {data.top_hashtags_to_monitor?.length > 0 && (
              <div className="card p-5">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-lime">
                  Top hashtags to monitor
                </h3>
                <div className="flex flex-wrap gap-2">
                  {data.top_hashtags_to_monitor.map((t, i) => (
                    <HashtagChip key={i} tag={t} />
                  ))}
                </div>
              </div>
            )}
            {data.best_performing_content_types?.length > 0 && (
              <div className="card p-5">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-lime">
                  Best content types
                </h3>
                <ul className="space-y-1 text-sm text-neutral-300">
                  {data.best_performing_content_types.map((t, i) => (
                    <li key={i}>• {t}</li>
                  ))}
                </ul>
              </div>
            )}
            {data.outreach_strategy && (
              <div className="card p-5">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-lime">
                  Outreach strategy
                </h3>
                <p className="text-sm text-neutral-300">{data.outreach_strategy}</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
