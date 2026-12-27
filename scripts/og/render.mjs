// Draws every share card in scripts/og/cards.tsx and writes it next to its page.
//
//   pnpm og            all cards
//   pnpm og books hk   only cards whose output path contains one of these words
//
// Uses the Chrome installed on this machine; set CHROME_PATH if it isn't found.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { build } from "esbuild";
import postcss from "postcss";
import sharp from "sharp";
import tailwindcss from "tailwindcss";
import loadConfig from "tailwindcss/loadConfig.js";

const run = promisify(execFile);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const [WIDTH, HEIGHT] = [1200, 630];
/** Drawn at twice the size and scaled down, which keeps the dots and lettering crisp. */
const SCALE = 2;
/** WhatsApp and some other apps skip previews much bigger than this. */
const MAX_BYTES = 300_000;

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH to a Chrome or Chromium binary.");

/** The site's two fonts plus a Thai hand, inlined so a card can never be drawn with a fallback font. */
async function fontCss() {
  const url = "https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:ital,wght@0,400;0,700;1,700&family=Mali:wght@700&display=block";
  // Google serves woff2 only to browsers it recognises.
  const get = async (u) => {
    const res = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 Chrome/140.0.0.0 Safari/537.36" } });
    if (!res.ok) throw new Error(`${u}: ${res.status}`);
    return res;
  };
  let css = await (await get(url)).text();
  for (const src of new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g))) {
    const data = Buffer.from(await (await get(src)).arrayBuffer()).toString("base64");
    css = css.replaceAll(src, `data:font/woff2;base64,${data}`);
  }
  return css;
}

async function siteCss() {
  const config = loadConfig(join(root, "tailwind.config.ts"));
  const content = ["scripts/og/*.tsx", "components/comic.tsx", "app/apple-prices/device-art.tsx"].map((f) => join(root, f));
  const { css } = await postcss([tailwindcss({ ...config, content })]).process("@tailwind base; @tailwind components; @tailwind utilities;", { from: undefined });
  return css;
}

const work = await mkdtemp(join(tmpdir(), "og-"));
try {
  const bundle = join(work, "cards.mjs");
  await build({
    entryPoints: [join(root, "scripts/og/cards.tsx")],
    outfile: bundle,
    bundle: true,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    tsconfig: join(root, "tsconfig.json"),
    // React's server renderer is CommonJS and calls require() for Node built-ins.
    banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
    logLevel: "warning",
  });
  const { cards, renderCard } = await import(pathToFileURL(bundle).href);
  const css = `${await fontCss()}\n${await siteCss()}\n:root { --font-bangers: Bangers, Mali; --font-comic: "Comic Neue", Mali; } body { margin: 0; }`;

  const only = process.argv.slice(2);
  const picked = cards.filter((card) => !only.length || only.some((word) => card.out.includes(word)));
  if (!picked.length) throw new Error(`No card matches: ${only.join(", ")}`);

  const draw = async (card, id) => {
    const page = join(work, `${id}.html`);
    const shot = join(work, `${id}.png`);
    // Image paths in the drawings are relative to public/.
    const base = pathToFileURL(`${join(root, "public")}/`).href;
    await writeFile(page, `<!doctype html><meta charset="utf-8"><base href="${base}"><style>${css}</style><body class="font-sans">${renderCard(card)}`);
    await run(chrome, [
      "--headless=new",
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      `--user-data-dir=${join(work, `profile-${id}`)}`,
      `--force-device-scale-factor=${SCALE}`,
      // Taller than the card: headless Chrome keeps some of the window for itself.
      `--window-size=${WIDTH},${HEIGHT + 200}`,
      "--virtual-time-budget=4000",
      `--screenshot=${shot}`,
      pathToFileURL(page).href,
    ]);

    const out = join(root, card.out);
    await mkdir(dirname(out), { recursive: true });
    const { size } = await sharp(shot)
      .extract({ left: 0, top: 0, width: WIDTH * SCALE, height: HEIGHT * SCALE })
      .resize(WIDTH, HEIGHT)
      .png({ palette: true, quality: 90, effort: 10 })
      .toFile(out);
    // Next.js turns opengraph-image.alt.txt into og:image:alt.
    if (card.out.startsWith("app/")) await writeFile(out.replace(/\.png$/, ".alt.txt"), card.alt);
    console.log(`${card.out}  ${Math.round(size / 1000)} KB${size > MAX_BYTES ? "  (over 300 KB, some apps may skip it)" : ""}`);
  };
  // A few Chromes at a time: quick, without swamping the machine.
  const queue = [...picked.entries()];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await draw(next[1], next[0]);
  };
  await Promise.all(Array.from({ length: 4 }, worker));
} finally {
  await rm(work, { recursive: true, force: true });
}
