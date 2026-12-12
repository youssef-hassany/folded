import Link from "next/link";
import { Plane } from "@/components/art";
import { Header } from "@/components/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap grid justify-items-center py-16 text-center">
        <Plane className="boil w-44 rotate-[160deg]" />
        <h1 className="mt-8 text-5xl">This one got lost in the post.</h1>
        <p className="mt-4 max-w-[40ch] text-xl">
          The link may be missing a few letters, or the person who wrote it has taken it back.
        </p>
        <Link href="/write" className="btn btn-main mt-8">
          Write a letter
        </Link>
      </main>
    </>
  );
}
