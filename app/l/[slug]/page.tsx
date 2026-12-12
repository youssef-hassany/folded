import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Plane } from "@/components/art";
import { LetterReader } from "@/components/letter-reader";
import { getLetter } from "@/lib/letters";

export async function generateMetadata({ params }: PageProps<"/l/[slug]">): Promise<Metadata> {
  const letter = await getLetter((await params).slug);
  if (!letter) return { title: "Lost in the post", robots: { index: false } };
  const title = `A letter for ${letter.to}`;
  const description = `${letter.from} wrote you something. Tap to open it.`;
  return {
    title,
    description,
    // Letters are for whoever has the link, not for search results.
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", siteName: "Folded" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function LetterPage({ params }: PageProps<"/l/[slug]">) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-svh place-content-center justify-items-center gap-4">
          <Plane className="boil w-32" />
          <p className="text-xl">The post is on its way…</p>
        </main>
      }
    >
      <Letter params={params} />
    </Suspense>
  );
}

async function Letter({ params }: Pick<PageProps<"/l/[slug]">, "params">) {
  const letter = await getLetter((await params).slug);
  if (!letter) notFound();
  return <LetterReader letter={letter} />;
}
