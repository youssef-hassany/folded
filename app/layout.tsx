import type { Metadata, Viewport } from "next";
import {
  Aref_Ruqaa,
  Cedarville_Cursive,
  Covered_By_Your_Grace,
  Gaegu,
  Gochi_Hand,
  Patrick_Hand,
  Playpen_Sans_Arabic,
} from "next/font/google";
import { DrawingTools } from "@/components/art";
import "./globals.css";

const display = Gochi_Hand({ variable: "--font-display", subsets: ["latin"], weight: "400" });
const ui = Patrick_Hand({ variable: "--font-ui", subsets: ["latin", "latin-ext"], weight: "400" });
const scribble = Covered_By_Your_Grace({ variable: "--font-scribble", subsets: ["latin"], weight: "400" });
const neat = Gaegu({ variable: "--font-neat", subsets: ["latin"], weight: "700", preload: false });
const cursive = Cedarville_Cursive({ variable: "--font-cursive", subsets: ["latin"], weight: "400", preload: false });
const arabic = Playpen_Sans_Arabic({ variable: "--font-arabic", subsets: ["arabic"], preload: false, adjustFontFallback: false });
const arabicCursive = Aref_Ruqaa({
  variable: "--font-arabic-cursive",
  subsets: ["arabic"],
  weight: "400",
  preload: false,
});

const fonts = [display, ui, scribble, neat, cursive, arabic, arabicCursive].map((font) => font.variable).join(" ");

const site = process.env.APP_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(site ? (site.startsWith("http") ? site : `https://${site}`) : "http://localhost:3000"),
  title: { default: "Folded: letters you have to open", template: "%s · Folded" },
  description: "Write a letter by hand (sort of), tuck in some photos, and send it as a link that opens like the real thing.",
};

export const viewport: Viewport = { themeColor: "#fdfdf8", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fonts}>
      <body>
        <DrawingTools />
        {children}
      </body>
    </html>
  );
}
