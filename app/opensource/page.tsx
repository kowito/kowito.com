import type { Metadata } from "next"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import type { ElementType } from "react"
import { INK, PageTitle, SiteHeader, Sticker, buttonClass, display, halftone, hardShadow, ink, tilts } from "@/components/comic"
import { Reveal } from "@/components/comic-motion"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbs, projects, softwareSourceCode } from "@/lib/structured-data"
import {
  ArrowRight,
  Boxes,
  ChartCandlestick,
  ExternalLink,
  Gauge,
  Music4,
  Cpu,
  Cable,
  Database,
  PackageOpen,
  Layers,
  Lock,
  PencilRuler,
  Radio,
  TerminalSquare,
  Zap,
  Activity,
  Server,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Open Source",
  description:
    "Open source projects by Kowit C.: the Chopin web framework, kowito-json and chopin-pg for Rust, and Astroneum, a charting library for React.",
}

type Module = {
  icon: ElementType
  title: string
  body: string
}

type Product = {
  id: string
  name: string
  tagline: string
  description: string
  status: "active" | "beta" | "maintained"
  /** The product's ink, used for its header strip and module tabs. */
  color: string
  icon: ElementType
  href?: string
  externalLinks?: { href: string; label: string }[]
  modules?: Module[]
}

const products: Product[] = [
  {
    id: "chopin",
    name: "Chopin",
    tagline: "High-speed modular web framework for Rust",
    description:
      "A full-stack Rust web framework built around zero-cost abstractions. Chopin provides a composable module system covering HTTP routing, authentication, database access, and developer tooling — designed to be assembled only what your project needs.",
    status: "active",
    color: INK.purple,
    icon: Music4,
    href: "/opensource/chopin",
    modules: [
      { icon: Layers, title: "chopin-core", body: "High-performance HTTP engine, router, and middleware pipeline." },
      { icon: Lock, title: "chopin-auth", body: "JWT login, password hashing, role checks and OAuth scopes." },
      { icon: Database, title: "chopin-orm", body: "Type-safe models, queries and migrations for PostgreSQL." },
      { icon: TerminalSquare, title: "chopin-cli", body: "Project scaffolding and developer productivity tooling." },
    ],
  },
  {
    id: "kowito-json",
    name: "kowito-json",
    tagline: "SIMD-accelerated JSON parsing for data-heavy workloads",
    description:
      "A specialized JSON parsing suite that leverages SIMD and ARM NEON instructions for hardware-level throughput. Focuses on zero-decode parsing and JIT-bound schemas to maximize serialization speed in high-volume data pipelines.",
    status: "maintained",
    color: INK.cyan,
    icon: Cpu,
    externalLinks: [{ href: "https://crates.io/users/kowito", label: "crates.io/users/kowito" }],
    modules: [
      { icon: Zap, title: "SIMD / ARM NEON", body: "Vectorised parsing paths for x86_64 and AArch64 targets." },
      { icon: Activity, title: "Zero-decode API", body: "Parse directly into typed structs with no intermediate allocations." },
    ],
  },
  {
    id: "chopin-pg",
    name: "chopin-pg",
    tagline: "Thread-per-core PostgreSQL driver for Rust",
    description:
      "A synchronous, non-blocking PostgreSQL driver, and the one Chopin uses. It's built for servers that run one worker per CPU core: each worker keeps its own connection pool, so there are no locks to share and no async runtime to pull in.",
    status: "beta",
    color: INK.green,
    icon: Server,
    externalLinks: [{ href: "https://crates.io/crates/chopin-pg", label: "crates.io" }],
    modules: [
      { icon: Cable, title: "Per-worker pools", body: "Each worker owns its connections, with checkout timeouts and automatic reconnects." },
      { icon: Database, title: "Real PostgreSQL features", body: "Prepared statements, transactions, bulk COPY and LISTEN/NOTIFY." },
    ],
  },
  {
    id: "astroneum",
    name: "Astroneum",
    tagline: "Financial charting library for React",
    description:
      "A typed React charting library for trading apps, from candlesticks to Renko and Heikin-Ashi. It brings indicators, drawing tools, multi-chart layouts and live datafeeds in one npm package, under the MIT license with no fees and no watermark.",
    status: "active",
    color: INK.orange,
    icon: ChartCandlestick,
    href: "/opensource/astroneum",
    externalLinks: [
      { href: "https://kowito.github.io/astroneum/demo/", label: "Live demo" },
      { href: "https://github.com/kowito/astroneum", label: "GitHub" },
    ],
    modules: [
      { icon: Gauge, title: "WebGL2 rendering", body: "GPU-accelerated candles, with a Canvas2D fallback where WebGL2 is missing." },
      { icon: Activity, title: "50 indicators", body: "SMA, EMA, MACD, RSI, Bollinger Bands, Ichimoku and more, plus custom plugins." },
      { icon: PencilRuler, title: "18 drawing tools", body: "Trend lines, Fibonacci, Gann boxes, pitchforks, Elliott waves and a ruler." },
      { icon: Radio, title: "Live datafeeds", body: "Crypto futures and Polygon.io built in, or bring your own with four methods." },
    ],
  },
]


const statusLabel: Record<Product["status"], { label: string; color: string }> = {
  active: { label: "Active!", color: INK.green },
  beta: { label: "Beta", color: INK.yellow },
  maintained: { label: "Maintained", color: INK.cyan },
}

export default function OpenSourcePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <JsonLd graph={[...Object.values(projects).map(softwareSourceCode), breadcrumbs({ name: "Open Source", path: "/opensource" })]} />
      <SiteHeader className="max-w-4xl" />

      <main className="container mx-auto flex-1 max-w-4xl px-4 pb-24">

        {/* ── Page header ── */}
        <PageTitle
          kicker={
            <span className="inline-flex items-center gap-1.5">
              <Boxes className="h-3.5 w-3.5" strokeWidth={3} />
              Open Source
            </span>
          }
          title="Products!" color={INK.purple} className="mb-14">
          <p className="max-w-2xl text-lg leading-relaxed">
            A vertical stack of Rust libraries — from hardware-level JSON parsing to a full web framework —
            each layer tuned for zero-cost abstractions and real-world developer ergonomics. Plus a financial
            charting library for React.
          </p>
          <Link
            href="https://crates.io/users/kowito"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("sm", "bg-[#4CC9F0]")}
          >
            <PackageOpen className="h-4 w-4" strokeWidth={2.5} />
            crates.io/users/kowito
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.5} />
          </Link>
        </PageTitle>

        {/* ── Product list ── */}
        <div className="space-y-10">
          {products.map((product, i) => {
            const Icon = product.icon
            const status = statusLabel[product.status]
            return (
              <Reveal key={product.id}>
                <article id={product.id} className={`scroll-mt-6 overflow-hidden bg-white ${ink} shadow-[8px_8px_0_0_#000] ${i % 2 ? "rotate-[0.4deg]" : "-rotate-[0.4deg]"}`}>
                  {/* Product header, printed in the product's ink */}
                  <div
                    className="flex flex-col gap-4 border-b-[3px] border-black p-5 sm:flex-row sm:items-center sm:justify-between md:px-7"
                    style={{ backgroundColor: product.color, ...halftone("rgba(0,0,0,0.14)", 6) }}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="grid h-14 w-14 shrink-0 place-items-center border-[3px] border-black bg-white shadow-[3px_3px_0_0_#000]">
                        <Icon className="h-7 w-7" strokeWidth={2.5} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className={`${display} text-4xl leading-none`}>{product.name}</h2>
                          <Sticker color={status.color} className="-rotate-3 uppercase tracking-wider">
                            {status.label}
                          </Sticker>
                        </div>
                        <p className="mt-1 text-sm font-bold">{product.tagline}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      {product.externalLinks?.map((link) => (
                        <Link key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={buttonClass("sm")}>
                          <ExternalLink className="h-4 w-4" strokeWidth={2.5} />
                          {link.label}
                        </Link>
                      ))}
                      {product.href && (
                        <Link href={product.href} className={buttonClass("sm", "bg-[#FFD400]")}>
                          View details
                          <ArrowRight className="h-4 w-4" strokeWidth={3} />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="space-y-6 p-5 md:p-7">
                    {/* Description */}
                    <p className="max-w-3xl leading-relaxed">{product.description}</p>

                    {/* Modules */}
                    {product.modules && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {product.modules.map((mod, j) => {
                          const ModIcon = mod.icon
                          return (
                            <div key={mod.title} className={`group bg-white ${ink} ${hardShadow} ${tilts[j % tilts.length]}`}>
                              <div className="flex items-center gap-2 border-b-[3px] border-black px-3 py-1.5" style={{ backgroundColor: product.color }}>
                                <ModIcon className="h-4 w-4 shrink-0 group-hover:animate-wiggle motion-reduce:animate-none" strokeWidth={2.5} />
                                <p className="font-mono text-sm font-bold">{mod.title}</p>
                              </div>
                              <p className="px-3 py-2.5 text-sm leading-relaxed">{mod.body}</p>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </main>

      <SiteFooter className="max-w-4xl px-4" />
    </div>
  )
}
