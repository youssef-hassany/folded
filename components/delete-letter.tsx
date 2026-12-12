"use client";

import { useState, useTransition } from "react";
import { deleteLetter } from "@/app/actions";

export function DeleteLetter({ slug }: { slug: string }) {
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <button className="link py-2" onClick={() => setAsking(true)}>
        Tear up
      </button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-x-4">
      <span>The link will stop working.</span>
      <button
        className="link problem py-2"
        disabled={pending}
        onClick={() => startTransition(() => deleteLetter(slug))}
      >
        {pending ? "Tearing…" : "Tear it up"}
      </button>
      <button className="link py-2" disabled={pending} onClick={() => setAsking(false)}>
        Keep it
      </button>
    </span>
  );
}
