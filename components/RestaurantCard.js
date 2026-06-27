"use client";

import { useState } from "react";
import CopyButton from "./CopyButton";
import { ConfidenceBadge, HashtagChip } from "./ui";
import { addToTracker } from "@/lib/store";
import { useToast } from "./Toast";

function MessageBlock({ title, text }) {
  if (!text) return null;
  return (
    <div className="rounded-lg border border-white/5 bg-black/30 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
          {title}
        </span>
        <CopyButton text={text} toastMessage={`${title} copied`} />
      </div>
      <p className="whitespace-pre-wrap text-sm text-neutral-200">{text}</p>
    </div>
  );
}

// Card for an AI-discovered Instagram restaurant lead (Section 1).
export default function RestaurantCard({ r }) {
  const { toast } = useToast();
  const [added, setAdded] = useState(false);

  const primaryHandle = (r.likely_handles && r.likely_handles[0]) || "";

  function handleAdd() {
    const res = addToTracker({
      name: r.name,
      instagram: primaryHandle,
      source: "AI Discovery",
      confidence: r.confidence,
      platform: "Instagram",
      area: r.area,
    });
    if (res.added) {
      setAdded(true);
      toast(`${r.name} added to tracker`);
    } else {
      toast(res.reason || "Already in tracker", "error");
    }
  }

  return (
    <div className="card card-hover animate-fadeIn flex flex-col gap-4 p-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-neutral-50">{r.name}</h3>
          <p className="text-sm text-neutral-400">📍 {r.area || "Dubai"}</p>
        </div>
        <ConfidenceBadge level={r.confidence} />
      </div>

      {/* Handles */}
      {r.likely_handles?.length > 0 && (
        <div>
          <div className="label">Likely Instagram handles</div>
          <div className="flex flex-wrap gap-2">
            {r.likely_handles.map((h, i) => {
              const clean = h.replace(/^@/, "");
              return (
                <a
                  key={i}
                  href={`https://instagram.com/${clean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-sm text-lime hover:border-lime/50 hover:underline"
                >
                  @{clean}
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* Meta row */}
      <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        <div>
          <div className="label">Est. followers</div>
          <div className="text-neutral-200">{r.estimated_followers || "—"}</div>
        </div>
        <div>
          <div className="label">Content type</div>
          <div className="text-neutral-200">{r.content_type || "—"}</div>
        </div>
        <div>
          <div className="label">Best time to DM</div>
          <div className="text-neutral-200">{r.best_time_to_dm || "—"}</div>
        </div>
      </div>

      {/* Hashtags */}
      {r.primary_hashtags?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {r.primary_hashtags.map((t, i) => (
            <HashtagChip key={i} tag={t} />
          ))}
        </div>
      )}

      {/* Pain points */}
      {r.pain_points && (
        <div>
          <div className="label">Pain points</div>
          <p className="text-sm text-neutral-300">{r.pain_points}</p>
        </div>
      )}

      {/* Personalization note highlighted */}
      {r.personalization_note && (
        <div className="rounded-lg border border-lime/40 bg-lime/10 p-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-lime">
            💡 Personalization note
          </div>
          <p className="text-sm text-neutral-100">{r.personalization_note}</p>
        </div>
      )}

      {/* Reasoning */}
      {r.reason && (
        <details className="text-sm">
          <summary className="cursor-pointer text-neutral-400 hover:text-lime">
            Why Claude thinks this restaurant exists
          </summary>
          <p className="mt-2 text-neutral-300">{r.reason}</p>
        </details>
      )}

      {/* Messages */}
      <div className="grid gap-3 sm:grid-cols-2">
        <MessageBlock title="DM — English" text={r.dm_english} />
        <MessageBlock title="DM — Amharic" text={r.dm_amharic} />
        <MessageBlock title="WhatsApp — English" text={r.whatsapp_pitch_english} />
        <MessageBlock title="WhatsApp — Amharic" text={r.whatsapp_pitch_amharic} />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button onClick={handleAdd} disabled={added} className="btn-lime">
          {added ? "✓ Added to tracker" : "+ Add to tracker"}
        </button>
        {primaryHandle && (
          <a
            href={`https://instagram.com/${primaryHandle.replace(/^@/, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
          >
            Open Instagram ↗
          </a>
        )}
      </div>
    </div>
  );
}
