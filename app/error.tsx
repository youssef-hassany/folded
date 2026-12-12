"use client";

import { useEffect } from "react";
import { Pen } from "@/components/art";

export default function ErrorPage({ error, retry }: { error: Error; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="wrap grid min-h-svh place-content-center justify-items-center text-center">
      <Pen className="boil w-28" />
      <h1 className="mt-6 text-5xl">The ink ran out.</h1>
      <p className="mt-4 text-xl">Something went wrong on our side. Trying again often fixes it.</p>
      <button className="btn btn-main mt-8" onClick={retry}>
        Try again
      </button>
    </main>
  );
}
