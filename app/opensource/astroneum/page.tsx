import type { Metadata } from "next"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { INK, PageTitle, SectionTitle, SiteHeader, Sticker, buttonClass, display, hardShadow, ink, tilts } from "@/components/comic"
import { Reveal } from "@/components/comic-motion"
import { CodeBlock, DataTable } from "@/components/doc-blocks"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbs, projects, softwareSourceCode } from "@/lib/structured-data"
import { BookOpen, ChartCandlestick, ExternalLink, Github, PackageOpen, Play } from "lucide-react"

export const metadata: Metadata = {
  title: "Astroneum, a Charting Library for React",
  description:
    "Astroneum is a free, MIT-licensed financial charting library for React: candlesticks, 50 indicators, 18 drawing tools and live data. Quick start, and how it compares with TradingView's libraries.",
}

const facts = ["React 18 and 19", "TypeScript", "MIT license", "No watermark"]

const links = [
  { href: "https://kowito.github.io/astroneum/demo/", label: "Live demo", icon: Play, color: "bg-[#FFD400]" },
  { href: "https://kowito.github.io/astroneum/docs/", label: "Docs", icon: BookOpen },
  { href: "https://github.com/kowito/astroneum", label: "GitHub", icon: Github },
  { href: "https://www.npmjs.com/package/astroneum", label: "npm", icon: PackageOpen },
]

const features = [
  { title: "Chart types", body: "Candlesticks, hollow candles, OHLC bars, lines, areas and Heikin-Ashi, plus Renko, range bars, Kagi and Point & Figure." },
  { title: "50 indicators", body: "SMA, EMA, MACD, RSI, Bollinger Bands, Ichimoku, SuperTrend and more. Add your own as a plugin or in the script editor." },
  { title: "18 drawing tools", body: "Trend lines, Fibonacci tools, Gann boxes, pitchforks, Elliott waves and a ruler, with snapping, undo and copy-paste." },
  { title: "Live data", body: "Ready-made feeds for crypto futures and Polygon.io. For anything else, write a datafeed with four methods." },
  { title: "Several charts at once", body: "Grids of up to 16 charts, or one symbol stacked at different periods, with the crosshair in sync." },
  { title: "Fast drawing", body: "Candles are drawn with WebGL2 where the browser has it, and Canvas2D where it doesn't." },
]

const quickStart = `import { useMemo } from 'react'
import {
  AstroneumChart,
  createStandardCryptoDatafeed,
  STANDARD_CRYPTO_SYMBOLS,
  type Period,
} from 'astroneum'
import 'astroneum/style.css'

const period: Period = { multiplier: 1, timespan: 'hour', text: '1H' }

export default function App() {
  const datafeed = useMemo(() => createStandardCryptoDatafeed(), [])

  return (
    <AstroneumChart
      symbol={STANDARD_CRYPTO_SYMBOLS[0]}
      period={period}
      datafeed={datafeed}
      theme="dark"
      subIndicators={['VOL']}
      style={{ width: '100%', height: 560 }}
    />
  )
}`

/** TradingView's side comes from the pages in `sources`. Check them again before changing the date. */
const checked = { iso: "2026-12-29", label: "29 Dec 2026" }

const comparison = [
  ["License", "MIT", "Apache 2.0", "Proprietary", "Proprietary"],
  ["Price", "Free", "Free", "Free on public sites with TradingView's logo", "Ask TradingView"],
  ["How you get it", "npm", "npm", "Request access to a private repository", "Request access to a private repository"],
  ["Credit on your page", "Not needed", "Notice and link to TradingView", "TradingView's logo", "Ask TradingView"],
  ["Built-in indicators", "50", "None", "110+", "110+"],
  ["Built-in drawing tools", "18", "None", "80+", "80+"],
  ["Renko, Kagi, Point & Figure", "Yes", "No", "No", "Yes"],
  ["Several charts in one layout", "Yes", "No", "No", "Yes"],
  ["Order entry and trading", "No", "No", "No", "Yes"],
  ["Framework", "React only", "Any", "Any", "Any"],
]

const sources = [
  { href: "https://www.tradingview.com/free-charting-libraries/", label: "TradingView's library comparison" },
  { href: "https://www.tradingview.com/charting-library-docs/latest/introduction/", label: "Advanced Charts terms" },
  { href: "https://github.com/tradingview/lightweight-charts#license", label: "Lightweight Charts license" },
]

const choices = [
  {
    pick: "Astroneum",
    color: INK.orange,
    when: "You're building in React and want indicators and drawing tools included, under a license that also covers private and paid apps.",
  },
  {
    pick: "Lightweight Charts",
    color: INK.cyan,
    when: "You want the smallest download or don't use React. TradingView puts it at 35 KB, while Astroneum 0.5 is about 126 KB gzipped. You add indicators and drawing tools yourself.",
  },
  {
    pick: "Advanced Charts",
    color: INK.green,
    when: "You run a public site, are happy to show TradingView's logo, and want the biggest set of indicators and drawing tools.",
  },
  {
    pick: "Trading Platform",
    color: INK.pink,
    when: "You need people to place orders from the chart, and have the budget for a commercial license.",
  },
]

const limits = [
  "It's for React only.",
  "It's still before 1.0, so minor releases can include breaking changes. Read the changelog before you upgrade.",
  "It shows charts, positions and market depth, but it doesn't place orders.",
  "It's a much younger and smaller project than TradingView's libraries.",
]

const link = "font-bold underline decoration-2 underline-offset-4"

export default function AstroneumPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <JsonLd
        graph={[
          softwareSourceCode(projects.astroneum),
          breadcrumbs({ name: "Open Source", path: "/opensource" }, { name: "Astroneum", path: "/opensource/astroneum" }),
        ]}
      />
      <SiteHeader className="max-w-5xl" back={{ href: "/opensource", label: "Open Source" }} />

      <main className="container mx-auto flex-1 max-w-5xl px-4 pb-20">
        <PageTitle
          kicker={
            <span className="inline-flex items-center gap-1.5">
              <ChartCandlestick className="h-3.5 w-3.5" strokeWidth={3} />
              Open Source
            </span>
          }
          title="Astroneum"
          color={INK.orange}
          className="mb-14"
        >
          <p className="max-w-2xl text-lg leading-relaxed">
            Astroneum is an open source financial charting library for React. It gives a trading app candlestick charts
            with indicators, drawing tools and live data in one npm package, free under the MIT license.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {facts.map((item, i) => (
              <Sticker key={item} color={[INK.orange, "#fff", INK.yellow][i % 3]} className={i % 2 ? "rotate-1" : "-rotate-1"}>
                {item}
              </Sticker>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            {links.map(({ href, label, icon: Icon, color }) => (
              <Link key={href} href={href} target="_blank" rel="noopener noreferrer" className={buttonClass("md", color)}>
                <Icon className="h-5 w-5" strokeWidth={2.5} />
                {label}
              </Link>
            ))}
          </div>
        </PageTitle>

        <div className="space-y-16">
          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="What's in it" color={INK.cyan} />
            </Reveal>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ title, body }, i) => (
                <Reveal key={title} delay={(i % 3) * 80}>
                  <div className={`h-full bg-white p-4 ${ink} ${hardShadow} ${tilts[i % tilts.length]}`}>
                    <h3 className={`${display} text-2xl leading-tight`}>{title}</h3>
                    <p className="mt-2 leading-relaxed">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="Quick start" sub="A live crypto chart" color={INK.yellow} />
            </Reveal>
            <CodeBlock label="Install">npm install astroneum</CodeBlock>
            <CodeBlock label="App.tsx">{quickStart}</CodeBlock>
            <p className="max-w-3xl leading-relaxed">
              On Next.js, also add <code className="bg-white px-1 font-mono text-sm">transpilePackages: [&apos;astroneum&apos;]</code>{" "}
              to your config. The{" "}
              <Link href="https://kowito.github.io/astroneum/docs/" target="_blank" rel="noopener noreferrer" className={link}>
                docs
              </Link>{" "}
              cover connecting your own data.
            </p>
          </section>

          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="Astroneum or TradingView?" color={INK.pink} />
            </Reveal>
            <p className="max-w-3xl leading-relaxed">
              TradingView offers three charting libraries. Lightweight Charts is small and open source, Advanced Charts
              is free but has conditions, and Trading Platform is the commercial one. Astroneum sits between the first
              two: open source like Lightweight Charts, with indicators and drawing tools built in like Advanced Charts,
              though fewer of them.
            </p>
            <DataTable
              caption={`Astroneum compared with TradingView's three charting libraries, checked on ${checked.label}`}
              color={INK.pink}
              head={["", "Astroneum", "Lightweight Charts", "Advanced Charts", "Trading Platform"]}
              rows={comparison.map((cells) => ({ key: cells[0], cells }))}
            />
            <p className="max-w-3xl text-sm leading-relaxed text-black/80">
              I make Astroneum, so check the sources too. TradingView&apos;s details are from its own pages on{" "}
              <time dateTime={checked.iso}>{checked.label}</time>:{" "}
              {sources.map(({ href, label }, i) => (
                <span key={href}>
                  {i > 0 && ", "}
                  <Link href={href} target="_blank" rel="noopener noreferrer" className={link}>
                    {label}
                  </Link>
                </span>
              ))}
              . Astroneum isn&apos;t affiliated with TradingView.
            </p>
          </section>

          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="Which one should you pick?" color={INK.green} />
            </Reveal>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {choices.map(({ pick, color, when }, i) => (
                <div key={pick} className={`bg-white ${ink} ${hardShadow} ${tilts[i % tilts.length]}`}>
                  <h3 className={`${display} border-b-[3px] border-black px-4 py-2 text-2xl leading-tight`} style={{ backgroundColor: color }}>
                    {pick}
                  </h3>
                  <p className="p-4 leading-relaxed">{when}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="Before you pick it" color={INK.orange} />
            </Reveal>
            <ul className="max-w-3xl space-y-3">
              {limits.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed">
                  <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 bg-black" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="https://github.com/kowito/astroneum" target="_blank" rel="noopener noreferrer" className={buttonClass("md", "max-w-full")}>
              <Github className="h-5 w-5 shrink-0" strokeWidth={2.5} />
              <span className="truncate">github.com/kowito/astroneum</span>
              <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            </Link>
          </section>
        </div>
      </main>

      <SiteFooter className="max-w-5xl px-4" />
    </div>
  )
}
