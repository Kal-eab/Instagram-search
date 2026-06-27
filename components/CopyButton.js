"use client";

import { useState } from "react";
import { useToast } from "./Toast";

// Copy-to-clipboard button that flashes a green checkmark for 2 seconds.
export default function CopyButton({ text, label = "Copy", toastMessage = "Copied to clipboard", className = "" }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text || "");
      } else {
        // Fallback for non-secure contexts (e.g. http://localhost in some browsers).
        const ta = document.createElement("textarea");
        ta.value = text || "";
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      toast(toastMessage);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      toast("Couldn't copy — select and copy manually", "error");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
        copied
          ? "border-lime/60 bg-lime/15 text-lime"
          : "border-white/10 bg-white/5 text-neutral-300 hover:border-lime/40 hover:text-lime"
      } ${className}`}
    >
      {copied ? (
        <>
          <span aria-hidden>✓</span> Copied
        </>
      ) : (
        <>
          <span aria-hidden>⧉</span> {label}
        </>
      )}
    </button>
  );
}
