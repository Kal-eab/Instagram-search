"use client";

// Small shared presentational helpers.

export function ConfidenceBadge({ level }) {
  const l = (level || "").toLowerCase();
  const styles =
    l === "high"
      ? "bg-lime/15 text-lime border-lime/40"
      : l === "medium"
      ? "bg-yellow-500/15 text-yellow-300 border-yellow-500/40"
      : "bg-neutral-600/30 text-neutral-300 border-neutral-500/40";
  return (
    <span className={`chip border ${styles}`}>
      {level || "Unknown"} confidence
    </span>
  );
}

export function HashtagChip({ tag }) {
  const clean = tag?.startsWith("#") ? tag : `#${tag}`;
  return (
    <span className="chip border border-lime/30 bg-lime/10 text-lime">{clean}</span>
  );
}

export function LoadingDots({ message }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex items-end gap-1.5">
        <span className="h-3 w-3 rounded-full bg-lime animate-pulseDots" style={{ animationDelay: "0ms" }} />
        <span className="h-3 w-3 rounded-full bg-lime animate-pulseDots" style={{ animationDelay: "200ms" }} />
        <span className="h-3 w-3 rounded-full bg-lime animate-pulseDots" style={{ animationDelay: "400ms" }} />
      </div>
      <p className="max-w-sm text-sm text-neutral-400">{message}</p>
    </div>
  );
}

export function EmptyState({ icon = "🔍", title, hint }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <div className="text-4xl" aria-hidden>
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-neutral-200">{title}</h3>
      {hint && <p className="max-w-md text-sm text-neutral-500">{hint}</p>}
    </div>
  );
}

export function Stars({ rating }) {
  if (rating == null || isNaN(rating)) {
    return <span className="text-xs text-neutral-500">No rating</span>;
  }
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <span className="text-yellow-400" aria-hidden>
        {"★".repeat(Math.min(full, 5))}
        <span className="text-neutral-700">{"★".repeat(Math.max(0, 5 - full))}</span>
      </span>
      <span className="text-neutral-300">{Number(rating).toFixed(1)}</span>
    </span>
  );
}

export function OpenBadge({ openNow, businessStatus }) {
  if (businessStatus === "CLOSED_PERMANENTLY") {
    return (
      <span className="chip border border-red-500/40 bg-red-500/15 text-red-300">
        Permanently closed
      </span>
    );
  }
  if (openNow === true) {
    return <span className="chip border border-lime/40 bg-lime/15 text-lime">Open now</span>;
  }
  if (openNow === false) {
    return (
      <span className="chip border border-red-500/40 bg-red-500/15 text-red-300">Closed now</span>
    );
  }
  return <span className="chip border border-neutral-600/40 bg-neutral-700/20 text-neutral-400">Hours unknown</span>;
}
