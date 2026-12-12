"use client";

import { useState } from "react";

const address = (slug: string) => `${window.location.origin}/l/${slug}`;

export function ShareLink({ slug, to, plain = false }: { slug: string; to: string; plain?: boolean }) {
  const [note, setNote] = useState("");

  async function share() {
    const url = address(slug);
    // Phones get their share sheet; everyone else gets the link copied.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: `A letter for ${to}`, url });
      } catch {
        // They closed the share sheet.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied");
    } catch {
      window.prompt("Copy this link:", url);
    }
    window.setTimeout(() => setNote(""), 2200);
  }

  return (
    <button className={plain ? "link py-2" : "btn btn-main"} onClick={share} aria-live="polite">
      {note || "Share the link"}
    </button>
  );
}
