"use client";

import { useEffect, useState } from "react";
import CopyButton from "./CopyButton";
import { LoadingDots, EmptyState } from "./ui";
import { getFavorites, addFavorite, removeFavorite, subscribe } from "@/lib/store";
import { useToast } from "./Toast";

const LANGUAGES = ["English", "Amharic", "Both"];

export default function WhatsAppGenerator() {
  const { toast } = useToast();
  const [restaurant, setRestaurant] = useState("");
  const [owner, setOwner] = useState("");
  const [area, setArea] = useState("");
  const [language, setLanguage] = useState("Both");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const refresh = () => setFavorites(getFavorites());
    refresh();
    const unsub = subscribe(refresh);
    return unsub;
  }, []);

  async function generate(e) {
    e?.preventDefault();
    if (!restaurant.trim()) {
      toast("Enter a restaurant name first", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurant, owner, area, language }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Generation failed", "error");
        return;
      }
      setResult(json);
      toast("Pitch generated");
    } catch (e2) {
      toast("Network error", "error");
    } finally {
      setLoading(false);
    }
  }

  function save(lang, text) {
    if (!text) return;
    addFavorite({ restaurant, owner, area, language: lang, text });
    toast("Saved to favorites");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Generator */}
      <div>
        <div className="card p-5">
          <h2 className="text-xl font-bold text-neutral-50">WhatsApp Message Generator</h2>
          <p className="mt-1 mb-4 text-sm text-neutral-400">
            Tight, 4-sentence pitches that open personally and end with a yes/no question.
          </p>
          <form onSubmit={generate} className="flex flex-col gap-3">
            <div>
              <label className="label">Restaurant name *</label>
              <input value={restaurant} onChange={(e) => setRestaurant(e.target.value)} className="input" placeholder="e.g. Habesha Palace" />
            </div>
            <div>
              <label className="label">Owner name</label>
              <input value={owner} onChange={(e) => setOwner(e.target.value)} className="input" placeholder="e.g. Selam" />
            </div>
            <div>
              <label className="label">Area in Dubai</label>
              <input value={area} onChange={(e) => setArea(e.target.value)} className="input" placeholder="e.g. Deira" />
            </div>
            <div>
              <label className="label">Language</label>
              <div className="flex gap-2">
                {LANGUAGES.map((l) => (
                  <button
                    type="button"
                    key={l}
                    onClick={() => setLanguage(l)}
                    className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      language === l
                        ? "border-lime bg-lime text-black"
                        : "border-white/10 bg-white/5 text-neutral-300 hover:border-lime/40"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-lime mt-1">
              {loading ? "Generating…" : "Generate pitch"}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="mt-5">
          {loading ? (
            <LoadingDots message="Claude is writing your pitch…" />
          ) : result ? (
            <div className="flex flex-col gap-3">
              {result.english && (
                <PitchBlock
                  title="English"
                  text={result.english}
                  onSave={() => save("English", result.english)}
                  onRegen={generate}
                />
              )}
              {result.amharic && (
                <PitchBlock
                  title="Amharic"
                  text={result.amharic}
                  onSave={() => save("Amharic", result.amharic)}
                  onRegen={generate}
                />
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Favorites */}
      <div>
        <div className="card p-5">
          <h3 className="text-lg font-bold text-neutral-50">⭐ Favorites</h3>
          <p className="mt-1 text-sm text-neutral-400">Saved pitches, stored locally.</p>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {favorites.length === 0 ? (
            <EmptyState icon="⭐" title="No favorites yet" hint="Generate a pitch and hit “Save to favorites”." />
          ) : (
            favorites.map((f) => (
              <div key={f.id} className="card animate-fadeIn p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-neutral-100">
                    {f.restaurant || "Untitled"}{" "}
                    <span className="text-xs font-normal text-neutral-500">· {f.language}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CopyButton text={f.text} toastMessage="Favorite copied" />
                    <button
                      onClick={() => {
                        removeFavorite(f.id);
                        toast("Removed from favorites");
                      }}
                      className="text-xs text-neutral-500 hover:text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm text-neutral-300">{f.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function PitchBlock({ title, text, onSave, onRegen }) {
  return (
    <div className="card animate-fadeIn p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-lime">{title}</span>
        <div className="flex items-center gap-2">
          <CopyButton text={text} toastMessage={`${title} pitch copied`} />
        </div>
      </div>
      <p className="whitespace-pre-wrap text-sm text-neutral-100">{text}</p>
      <div className="mt-3 flex gap-2">
        <button onClick={onRegen} className="btn-ghost text-xs">
          ↻ Regenerate
        </button>
        <button onClick={onSave} className="btn-lime text-xs">
          ⭐ Save to favorites
        </button>
      </div>
    </div>
  );
}
