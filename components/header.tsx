import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions";
import { getUser } from "@/lib/session";
import { Mark } from "./art";

export function Header() {
  return (
    <header className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5">
      <Link href="/" className="display flex items-center gap-2 text-[2rem]">
        <Mark className="w-11" /> folded
      </Link>
      <nav className="flex min-h-11 items-center gap-5">
        <Suspense>
          <Account />
        </Suspense>
      </nav>
    </header>
  );
}

async function Account() {
  const user = await getUser();
  if (!user) {
    return (
      // A route handler that leaves the site, so not a <Link>.
       
      <a className="link py-2" href="/api/auth/google?next=/letters">
        Sign in
      </a>
    );
  }
  return (
    <>
      <Link className="link py-2" href="/letters">
        My letters
      </Link>
      <form action={signOut}>
        <button className="link py-2">Sign out</button>
      </form>
    </>
  );
}
