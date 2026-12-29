import type { ReactNode } from "react";
import { ChartCandlestick, Cpu, Music4, Server } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { books } from "@/app/books/data";
import { Caption, INK, display, halftone, lettering } from "@/components/comic";
import {
  Candles,
  Covers,
  Crates,
  Devices,
  Dumbbell,
  Globe,
  HarbourSkyline,
  Logbook,
  Piano,
  Portrait,
  PrivateDeck,
  StreetFood,
  Suitcase,
  Superjumbo,
  Vault,
} from "./art";

/*
 * One share card per page. To add a page, add an entry here and run `pnpm og`.
 * Keep prices, counts and body stats off the cards: they are images, so they can't update with the page.
 */

type Card = {
  /** Where the image is written, from the repo root. */
  out: string;
  /** Shown in the address strip. */
  path: string;
  kicker: string;
  /** One entry per line. */
  title: string[];
  /** Lettering size in px; the longest line has about 560px of room. */
  size: number;
  /** Title ink, matching the page's own title. */
  color: string;
  sub: string;
  /** Ink behind the drawing. */
  backdrop: string;
  art: ReactNode;
  /** Image description for screen readers. */
  alt: string;
};

/** Matches the start of the title, so long subtitles can be left off. */
const coverOf = (title: string) => {
  const cover = books.find((b) => b.title.startsWith(title))?.cover;
  if (!cover) throw new Error(`No cover for "${title}" in app/books/data.ts`);
  return cover;
};

export const cards: Card[] = [
  {
    out: "app/opengraph-image.png",
    path: "",
    kicker: "Meanwhile, at the keyboard…",
    title: ["Kowit C."],
    size: 176,
    color: INK.yellow,
    sub: "Software engineer, BBQ arsonist, digital craftsman.",
    backdrop: INK.cyan,
    art: <Portrait />,
    alt: "Kowit C., digital craftsman: a polar bear in glasses and a cap, in a comic-book panel.",
  },
  {
    out: "app/safe/opengraph-image.png",
    path: "/safe",
    kicker: "Multisig wallet",
    title: ["Safe"],
    size: 230,
    color: INK.yellow,
    sub: "Every transaction, checked in your browser before you sign.",
    backdrop: INK.purple,
    art: <Vault />,
    alt: "Safe, a multisig wallet: a comic-book vault with two signed stickers.",
  },
  {
    out: "app/opensource/opengraph-image.png",
    path: "/opensource",
    kicker: "Meanwhile, on GitHub…",
    title: ["Open", "Source"],
    size: 178,
    color: INK.purple,
    sub: "Rust libraries, and charts for React.",
    backdrop: INK.yellow,
    art: (
      <Crates
        items={[
          { name: "Chopin", note: "Web framework for Rust", icon: Music4, color: INK.purple },
          { name: "kowito-json", note: "SIMD JSON parsing", icon: Cpu, color: INK.cyan },
          { name: "chopin-pg", note: "Thread-per-core PostgreSQL", icon: Server, color: INK.green },
          { name: "Astroneum", note: "Financial charts for React", icon: ChartCandlestick, color: INK.orange },
        ]}
      />
    ),
    alt: "Open source projects by Kowit C.: Chopin, kowito-json, chopin-pg and Astroneum.",
  },
  {
    out: "app/opensource/chopin/opengraph-image.png",
    path: "/opensource/chopin",
    kicker: "Open source",
    title: ["Chopin"],
    size: 200,
    color: INK.purple,
    sub: "A fast, modular web framework for Rust.",
    backdrop: INK.orange,
    art: <Piano />,
    alt: "Chopin, a web framework for Rust: comic-book piano keys with notes flying off them.",
  },
  {
    out: "app/opensource/astroneum/opengraph-image.png",
    path: "/opensource/astroneum",
    kicker: "Open source",
    title: ["Astroneum"],
    size: 124,
    color: INK.orange,
    sub: "Financial charts for React.",
    backdrop: INK.cyan,
    art: <Candles />,
    alt: "Astroneum, a charting library for React: a comic-book candlestick chart climbing to the right.",
  },
  {
    out: "app/apple-prices/opengraph-image.png",
    path: "/apple-prices",
    kicker: "Price check",
    title: ["Apple", "Prices", "in Asia"],
    size: 120,
    color: INK.yellow,
    sub: "Apple's own prices, compared in baht.",
    backdrop: INK.pink,
    art: <Devices />,
    alt: "Apple Prices in Asia: a MacBook Pro, Mac mini and iPhone with price tags from five countries.",
  },
  {
    out: "app/countries/opengraph-image.png",
    path: "/countries",
    kicker: "Meanwhile, in Bangkok…",
    title: ["Countries!"],
    size: 132,
    color: INK.red,
    sub: "Where I've been, where I'm going, and every route from Bangkok.",
    backdrop: INK.yellow,
    art: <Globe />,
    alt: "Countries: a comic-book globe with flight routes leaving Bangkok.",
  },
  {
    out: "app/books/opengraph-image.png",
    path: "/books",
    kicker: "Bookshelf",
    title: ["Books"],
    size: 210,
    color: INK.orange,
    sub: "Everything on my shelf. Habits still pending.",
    backdrop: INK.green,
    art: <Covers covers={["Atomic Habits", "Sapiens", "Animal Farm", "Rework", "Principles", "Predictably Irrational"].map(coverOf)} />,
    alt: "Books: six covers from the shelf, including Atomic Habits, Sapiens and Animal Farm.",
  },
  {
    out: "app/personal-training/opengraph-image.png",
    path: "/personal-training",
    kicker: "Meanwhile, at the gym…",
    title: ["Personal", "Training"],
    size: 146,
    color: INK.red,
    sub: "The whole weekly program: every set, rep and cue.",
    backdrop: INK.yellow,
    art: <Dumbbell />,
    alt: "Personal Training: a big red comic-book dumbbell.",
  },
  {
    out: "app/personal-training/progress/opengraph-image.png",
    path: "/personal-training/progress",
    kicker: "Meanwhile, in the logbook…",
    title: ["Training", "Log"],
    size: 162,
    color: INK.cyan,
    sub: "Private. Every set, written down.",
    backdrop: INK.orange,
    art: <Logbook />,
    alt: "Training Log: a logbook of ticked-off sets, closed with a padlock.",
  },
  {
    out: "app/diet/opengraph-image.png",
    path: "/diet",
    kicker: "Street food edition",
    title: ["Thai Street", "Food Diet"],
    size: 128,
    color: INK.green,
    sub: "Seven days of real food from real streets.",
    backdrop: INK.red,
    art: <StreetFood />,
    alt: "Thai Street Food Diet: grilled pork skewers, boiled eggs and a bowl of rice.",
  },
  {
    out: "app/anutta/opengraph-image.png",
    path: "/anutta",
    kicker: "Travel · Tech · Smart lifestyle",
    title: ["Anutta"],
    size: 196,
    color: INK.yellow,
    sub: "A personal blog by Anutta Parse Code.",
    backdrop: INK.pink,
    art: <Suitcase />,
    alt: "Anutta, a personal blog: a suitcase covered in travel and code stickers.",
  },
  {
    out: "app/anutta/pitch/opengraph-image.png",
    path: "/anutta/pitch",
    kicker: "Anutta Parse Code",
    title: ["Pitch", "Deck"],
    size: 168,
    color: INK.red,
    sub: "Private presentation. Password required.",
    backdrop: INK.purple,
    art: <PrivateDeck />,
    alt: "Pitch Deck: a presentation board behind a padlock.",
  },
  {
    out: "public/og/anutta/1-airbus-a380.png",
    path: "/anutta",
    kicker: "Flight review",
    title: ["Airbus", "A380"],
    size: 164,
    color: INK.red,
    sub: "เครื่องบินโดยสารที่ใหญ่ที่สุดในโลก",
    backdrop: INK.cyan,
    art: <Superjumbo />,
    alt: "Airbus A380 review: a comic-book double-decker plane above the clouds.",
  },
  {
    out: "public/og/anutta/2-hk-trip.png",
    path: "/anutta",
    kicker: "Trip plan",
    title: ["Hong Kong", "Trip"],
    size: 132,
    color: INK.pink,
    sub: "เจาะลึกแผนการเดินทาง",
    backdrop: INK.orange,
    art: <HarbourSkyline />,
    alt: "Hong Kong trip plan: a red-sailed junk crossing Victoria Harbour.",
  },
];

/** Slanted ink field with a sunburst, the same trick as the globe panel on /countries. */
function Backdrop({ color }: { color: string }) {
  const [cx, cy] = [890, 315];
  const rays = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2 + 0.07;
    const at = (d: number) => `${(cx + 900 * Math.cos(a + d)).toFixed(1)},${(cy + 900 * Math.sin(a + d)).toFixed(1)}`;
    return `${cx},${cy} ${at(-0.062)} ${at(0.062)}`;
  });
  return (
    <svg viewBox="0 0 1200 630" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <clipPath id="field">
          <path d="M668 0 H1200 V630 H588 Z" />
        </clipPath>
        <pattern id="field-dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="2.4" fill="#000" fillOpacity="0.16" />
        </pattern>
      </defs>
      <g clipPath="url(#field)">
        <rect width="1200" height="630" fill={color} />
        {rays.map((points) => (
          <polygon key={points} points={points} fill="#fff" fillOpacity="0.38" />
        ))}
        <rect width="1200" height="630" fill="url(#field-dots)" />
      </g>
      <path d="M668 -10 L588 640" stroke="#000" strokeWidth="9" />
    </svg>
  );
}

function CardView({ card }: { card: Card }) {
  return (
    <div className="relative h-[630px] w-[1200px] overflow-hidden text-black" style={{ backgroundColor: INK.paper, ...halftone("rgba(0,0,0,0.1)", 12) }}>
      <Backdrop color={card.backdrop} />
      <div className="absolute left-[620px] top-[20px] h-[590px] w-[560px]">{card.art}</div>
      <div className="absolute inset-y-0 left-[52px] flex w-[560px] flex-col justify-center pb-[64px]">
        <Caption className="w-fit -rotate-2 whitespace-nowrap border-4 px-4 py-1.5 text-[22px] shadow-[5px_5px_0_0_#000]">{card.kicker}</Caption>
        <h1 className={`${display} mt-7 -rotate-2 whitespace-nowrap leading-[0.92]`} style={{ ...lettering(card.size > 160 ? 9 : 7, card.size > 160 ? 11 : 9), color: card.color, fontSize: card.size }}>
          {card.title.map((text) => (
            <span key={text} className="block">
              {text}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-[500px] text-balance text-[32px] font-bold leading-[1.3]">{card.sub}</p>
      </div>
      <p className={`${display} absolute bottom-0 left-0 bg-black px-[52px] pb-3 pt-3.5 text-[30px] leading-none text-white`}>
        kowito.com<span style={{ color: INK.yellow }}>{card.path}</span>
      </p>
    </div>
  );
}

export const renderCard = (card: Card) => renderToStaticMarkup(<CardView card={card} />);
