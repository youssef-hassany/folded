import type { Metadata } from "next";
import { Suspense } from "react";
import { Composer } from "@/components/composer";
import { Header } from "@/components/header";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Write a letter" };

export default function WritePage({ searchParams }: PageProps<"/write">) {
  return (
    <>
      <Header />
      <main className="wrap pb-24">
        <Suspense fallback={<p className="py-10 text-xl">Finding a clean sheet of paper…</p>}>
          <Desk searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Desk({ searchParams }: Pick<PageProps<"/write">, "searchParams">) {
  const [user, { signin }] = await Promise.all([getUser(), searchParams]);
  return <Composer userName={user?.name ?? null} signInFailed={signin === "failed"} />;
}
