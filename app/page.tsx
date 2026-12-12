import Link from "next/link";
import { ComicPhotos, ComicSend, ComicWrite, HeroScene } from "@/components/art";
import { Header } from "@/components/header";

const STEPS = [
  { art: <ComicWrite />, title: "Write it", text: "Pick some paper and a handwriting that feels like you." },
  { art: <ComicPhotos />, title: "Tuck in photos", text: "Up to six. They come out as glossy studio prints." },
  { art: <ComicSend />, title: "Send the link", text: "They break the seal, unfold the page and read. No account needed." },
];

export default function Home() {
  return (
    <>
      <Header />
      <main className="wrap">
        <section className="hero">
          <div>
            <h1>Some things deserve an envelope.</h1>
            <p className="mt-6 max-w-[32ch] text-2xl leading-snug">
              Write someone a letter, tuck in a few photos, and send it as a link they get to open.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href="/write" className="btn btn-main">
                Write a letter
              </Link>
              <Link href="/l/sample" className="link py-2 text-xl">
                Open a sample
              </Link>
            </div>
          </div>
          <HeroScene className="hero-scene boil" />
        </section>

        <section className="pb-24" aria-labelledby="how">
          <h2 id="how" className="mb-8 text-[2.5rem]">
            How it goes
          </h2>
          <ol className="comic">
            {STEPS.map((step) => (
              <li key={step.title}>
                <div className="framed comic-panel">{step.art}</div>
                <h3 className="mt-3 text-[1.75rem]">{step.title}</h3>
                <p className="mt-1 max-w-[34ch]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </>
  );
}
