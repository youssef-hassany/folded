import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EnvelopeFront, Plane } from "@/components/art";
import { DeleteLetter } from "@/components/delete-letter";
import { Header } from "@/components/header";
import { ShareLink } from "@/components/share-link";
import { getMyLetters, type SentLetter } from "@/lib/letters";

export const metadata: Metadata = { title: "My letters" };

export default function LettersPage() {
  return (
    <>
      <Header />
      <main className="wrap pb-24">
        <div className="mt-4 mb-12 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-5xl">Letters you’ve sent</h1>
          <Link href="/write" className="btn btn-main">
            Write a letter
          </Link>
        </div>
        <Suspense fallback={<p className="text-xl">Looking through the drawer…</p>}>
          <Mailbox />
        </Suspense>
      </main>
    </>
  );
}

async function Mailbox() {
  const letters = await getMyLetters();
  if (!letters) {
    return (
      <div className="grid justify-items-start gap-5">
        <p className="text-xl">Sign in to see the letters you’ve written.</p>
        { }
        <a className="btn btn-quiet" href="/api/auth/google?next=/letters">
          Sign in with Google
        </a>
      </div>
    );
  }
  if (!letters.length) {
    return (
      <div className="grid justify-items-center gap-5 py-10 text-center">
        <Plane className="boil w-40" />
        <p className="max-w-[34ch] text-xl">Nothing here yet. Your letters will be kept here once you’ve sealed one.</p>
      </div>
    );
  }
  return (
    <ul className="mailbox">
      {letters.map((letter) => (
        <li key={letter.slug}>
          <Link href={`/l/${letter.slug}`} aria-label={`Letter to ${letter.to}`}>
            <EnvelopeFront to={letter.to} envelope={letter.envelope} date={letter.date} />
          </Link>
          <p className="mt-4">{describe(letter)}</p>
          <div className="flex flex-wrap items-center gap-x-5">
            <ShareLink slug={letter.slug} to={letter.to} plain />
            <DeleteLetter slug={letter.slug} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function describe({ opens, photoCount }: SentLetter) {
  const opened = opens === 0 ? "Not opened yet" : opens === 1 ? "Opened once" : `Opened ${opens} times`;
  if (!photoCount) return opened;
  return `${opened}, ${photoCount === 1 ? "1 photo" : `${photoCount} photos`} inside`;
}
