import type { Metadata } from "next"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { INK, PageTitle, Panel, SectionTitle, SiteHeader, Sticker, buttonClass, display, hardShadow, ink, tilts } from "@/components/comic"
import { Reveal } from "@/components/comic-motion"
import { CodeBlock, DataTable } from "@/components/doc-blocks"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbs, projects, softwareSourceCode } from "@/lib/structured-data"
import { ArrowRight, Music4, Github, ExternalLink, FileCode2 } from "lucide-react"

export const metadata: Metadata = {
  title: "Chopin, a Web Framework for Rust",
  description:
    "Chopin is an open source web framework for Rust with its own HTTP engine, PostgreSQL driver, ORM and auth. How it works, how to start, benchmarks and current limits.",
}

const facts = ["Rust", "MIT license", "Linux and macOS", "HTTP/1.1 and TLS", "PostgreSQL"]

const howItWorks = [
  {
    title: "One worker per core",
    body: "Each CPU core runs its own event loop with its own listening socket, memory and connections. Workers share nothing, so they never wait on each other.",
  },
  {
    title: "Straight to the kernel",
    body: "Chopin talks to epoll on Linux and kqueue on macOS directly, with an optional io_uring backend. There's no Tokio underneath.",
  },
  {
    title: "Few allocations",
    body: "Requests are parsed in place, headers and route parameters live on the stack, and files go out through sendfile without being copied.",
  },
]

const crates = [
  { name: "chopin-core", body: "The HTTP engine: router, extractors, middleware, TLS, rate limiting, file serving and OpenAPI output." },
  { name: "chopin-macros", body: "Route attributes such as #[get(\"/posts/:id\")], plus role and scope guards." },
  { name: "chopin-pg", body: "A synchronous, non-blocking PostgreSQL driver with a connection pool for each worker." },
  { name: "chopin-orm", body: "Models from a derive macro, a type-safe query builder and migrations." },
  { name: "chopin-auth", body: "JWT, Argon2 password hashing, role checks, OAuth scopes and PKCE." },
  { name: "chopin-cli", body: "Project scaffolding, a hot-reload dev server, migrations and code generators." },
]

const install = `cargo install chopin-cli
chopin new my_app
cd my_app
chopin dev`

const hello = `use chopin_core::{get, Chopin, Context, Response};

#[get("/")]
fn index(_ctx: Context) -> Response {
    Response::text("Hello, world!")
}

fn main() {
    Chopin::new()
        .mount_all_routes()
        .serve("0.0.0.0:8080")
        .unwrap();
}`

/** From the "Performance Benchmark" section of the Chopin README. */
const benchmark = [
  { name: "Chopin", json: 652_465, plaintext: 2_694_197 },
  { name: "Axum", json: 580_429, plaintext: 2_162_232 },
  { name: "Elysia", json: 515_637, plaintext: 1_337_024 },
  { name: "Hono", json: 238_367, plaintext: 322_058 },
]

const limits = [
  "It needs nightly Rust.",
  "It's still before 1.0, so minor releases can break things.",
  "The server speaks HTTP/1.1 only. HTTP/2 and WebSocket have codecs, but the server can't hold those connections yet.",
  "Handlers are plain synchronous functions, so async libraries from the Tokio world don't drop straight in.",
  "PostgreSQL is the only database it has a driver for.",
]

const contributionFlow = [
  "Use issues for bug reports and feature requests",
  "Track implementation discussion in pull requests",
  "Ship changes in small, reviewable iterations",
]

const link = "font-bold underline decoration-2 underline-offset-4"

export default function ChopinPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <JsonLd
        graph={[
          softwareSourceCode(projects.chopin),
          breadcrumbs({ name: "Open Source", path: "/opensource" }, { name: "Chopin", path: "/opensource/chopin" }),
        ]}
      />
      <SiteHeader className="max-w-5xl" back={{ href: "/opensource", label: "Open Source" }} />

      <main className="container mx-auto flex-1 max-w-5xl px-4 pb-20">
        <PageTitle
          kicker={
            <span className="inline-flex items-center gap-1.5">
              <Music4 className="h-3.5 w-3.5" strokeWidth={3} />
              Open Source
            </span>
          }
          title="Chopin"
          color={INK.purple}
          className="mb-14"
        >
          <p className="max-w-2xl text-lg leading-relaxed">
            Chopin is an open source web framework for Rust. It brings its own HTTP engine, PostgreSQL driver, ORM, auth
            and command-line tool, all designed around one idea: give every CPU core its own worker and let them share
            nothing.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {facts.map((item, i) => (
              <Sticker key={item} color={[INK.purple, "#fff", INK.yellow][i % 3]} className={i % 2 ? "rotate-1" : "-rotate-1"}>
                {item}
              </Sticker>
            ))}
          </div>
        </PageTitle>

        <div className="space-y-16">
          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="How it works" color={INK.cyan} />
            </Reveal>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {howItWorks.map(({ title, body }, i) => (
                <Reveal key={title} delay={i * 80}>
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
              <SectionTitle title="Quick start" sub="Nightly Rust" color={INK.yellow} />
            </Reveal>
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              <CodeBlock label="Create a project and run it">{install}</CodeBlock>
              <CodeBlock label="The smallest server: src/main.rs">{hello}</CodeBlock>
            </div>
          </section>

          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="What's in it" sub="Six crates" color={INK.pink} />
            </Reveal>
            <DataTable
              caption="The crates that make up Chopin"
              color={INK.pink}
              head={["Crate", "What it does"]}
              rows={crates.map(({ name, body }) => ({
                key: name,
                cells: [
                  <Link key="name" href={`https://crates.io/crates/${name}`} target="_blank" rel="noopener noreferrer" className="font-mono underline decoration-2 underline-offset-4">
                    {name}
                  </Link>,
                  body,
                ],
              }))}
            />
          </section>

          <section className="space-y-7">
            <Reveal>
              <SectionTitle title="How fast is it?" sub="Requests per second" color={INK.green} />
            </Reveal>
            <p className="max-w-3xl leading-relaxed">
              In my run of the TechEmpower benchmark on <time dateTime="2026-05-26">26 May 2026</time>, Chopin 0.5.31 had
              the highest peak throughput of the four frameworks tested. It wasn&apos;t ahead everywhere: Axum was faster
              on JSON up to 128 connections, and Chopin only took over at 256 and above.
            </p>
            <DataTable
              caption="Requests per second for Chopin, Axum, Elysia and Hono in a TechEmpower benchmark run on 26 May 2026"
              color={INK.green}
              head={["Framework", "JSON, 512 connections", "Plaintext, pipeline depth 16,384"]}
              rows={benchmark.map(({ name, json, plaintext }) => ({
                key: name,
                cells: [name, json.toLocaleString("en-US"), plaintext.toLocaleString("en-US")],
              }))}
            />
            <p className="max-w-3xl text-sm leading-relaxed text-black/80">
              This was my own run, not an official TechEmpower result: Linux in Docker on Apple Silicon, JSON and
              plaintext tests only. Hardware, kernel and compiler settings all move these numbers, so measure your own
              workload. The{" "}
              <Link href="https://github.com/kowito/chopin/blob/main/docs/BENCHMARKS.md" target="_blank" rel="noopener noreferrer" className={link}>
                benchmark guide
              </Link>{" "}
              covers tuning and other runs.
            </p>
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
          </section>

          <Reveal>
            <Panel color={INK.green} dots className="rotate-[0.5deg] p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center border-[3px] border-black bg-white shadow-[3px_3px_0_0_#000]">
                  <FileCode2 className="h-6 w-6" strokeWidth={2.5} />
                </span>
                <h2 className={`${display} text-4xl leading-none`}>Repository</h2>
              </div>
              <p className="mt-4 font-bold">Main source and contribution entry point:</p>
              <Link
                href="https://github.com/kowito/chopin"
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("md", "mt-4 max-w-full")}
              >
                <Github className="h-5 w-5 shrink-0" strokeWidth={2.5} />
                <span className="truncate">github.com/kowito/chopin</span>
                <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              </Link>
              <ol className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-3">
                {contributionFlow.map((item, i) => (
                  <li key={item} className="flex items-center gap-2">
                    <Sticker color={INK.yellow} className="text-xs">
                      {item}
                    </Sticker>
                    {i < contributionFlow.length - 1 && <ArrowRight aria-hidden className="h-5 w-5 shrink-0" strokeWidth={3} />}
                  </li>
                ))}
              </ol>
            </Panel>
          </Reveal>
        </div>
      </main>

      <SiteFooter className="max-w-5xl px-4" />
    </div>
  )
}
