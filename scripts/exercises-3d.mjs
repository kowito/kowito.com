// Fetches the 3D demos used in app/personal-training/program.ts and draws their still pictures.
//
//   pnpm exercises
//
// Every `clip: "<id>"` in the program is one exercise of TalktoFit 3D Exercises (MIT). This downloads
// only the files those need into public/exercises-3d, and writes their mistakes to clips.json.
// Uses the Chrome installed on this machine; set CHROME_PATH if it isn't found.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import sharp from "sharp";

/** The version the player in lib/exercise-player was copied from. Move both together. */
const COMMIT = "8fc05f3660be8f147a9da154aa6e653af374ee83";
const SOURCE = `https://raw.githubusercontent.com/cihataykas/talktofit-3d-exercises/${COMMIT}`;
const SEX = "male";
/** Pixels per side of a still; they are shown at up to about 300 CSS pixels. */
const STILL = 600;

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public/exercises-3d");

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH to a Chrome or Chromium binary.");

const download = async (path) => {
  const res = await fetch(`${SOURCE}/${path}`);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};
const save = async (path, bytes) => {
  await mkdir(dirname(join(out, path)), { recursive: true });
  await writeFile(join(out, path), bytes);
  return bytes;
};
const copy = async (path) => save(path, await download(`data/${path}`));

/** Runs `task` over the items, a few at a time. */
async function each(items, task, width = 6) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: width }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await task(item);
    }),
  );
}

const program = await readFile(join(root, "app/personal-training/program.ts"), "utf8");
const ids = [...new Set([...program.matchAll(/^\s+clip: "([^"]+)"/gm)].map((m) => m[1]))].sort();
const catalog = JSON.parse(await download("data/catalog.json"));
const entries = new Map((Array.isArray(catalog) ? catalog : catalog.exercises).map((e) => [e.id, e]));
const unknown = ids.filter((id) => !entries.has(id));
if (unknown.length) throw new Error(`Not in the catalogue: ${unknown.join(", ")}`);

await rm(out, { recursive: true, force: true });

// Clips, then whatever their headers ask for.
const rigs = new Map();
const equipment = new Set();
await each(ids, async (id) => {
  const bytes = await copy(`clips/${id}-${SEX}.bin`);
  const header = JSON.parse(bytes.subarray(8, bytes.readUInt32LE(4)).toString("utf8"));
  rigs.set(header.rig, header.rigHash);
  for (const name of [header.prop, header.stationary, ...(header.pieces ?? []).map(([n]) => n), ...(header.rigid ?? [])]) {
    if (name) equipment.add(name);
  }
});
await each(rigs, async ([name, hash]) => {
  await copy(`rigs/${name}.json`);
  const bytes = await copy(`rigs/${name}.bin`);
  if (createHash("sha256").update(bytes).digest("hex") !== hash) throw new Error(`Rig ${name} doesn't match its clips`);
});
await each(equipment, async (name) => {
  await copy(`equipment/${name}.json`);
  await copy(`equipment/${name}.bin`);
});
// The skin is a 740 KB picture; on a body a few hundred pixels tall, half the size looks the same.
await save(`skins/${SEX}.jpg`, await sharp(await download(`data/skins/${SEX}.jpg`)).resize(1024, 1024, { fit: "inside" }).jpeg({ quality: 82, mozjpeg: true }).toBuffer());
// Both licences have to travel with the files.
await save("LICENSE.txt", await download("LICENSE"));
await copy("equipment/gym3d-LICENSE.txt");

const clips = Object.fromEntries(
  ids.map((id) => {
    const { muscles, mistakes } = entries.get(id);
    return [id, { shares: muscles.map((m) => m.share), mistakes }];
  }),
);
await writeFile(join(root, "app/personal-training/clips.json"), `${JSON.stringify(clips, null, 2)}\n`);

// ── Stills: the first frame, and the one where the body is furthest from it ──
const page = `
  import { ExercisePlayer, Skin } from "./lib/exercise-player";
  const clips = ${JSON.stringify(clips)};
  const send = (path, body) => fetch(path, { method: "POST", body });
  // A clip is a whole rep, there and back, so the far end is somewhere in the middle.
  const farthest = (skin) => {
    skin.pose(0);
    const start = skin.points.slice();
    let [best, most] = [0, 0];
    for (let frame = 1; frame < skin.frames; frame++) {
      skin.pose(frame);
      const moved = skin.points.reduce((sum, p, i) => sum + (p - start[i]) ** 2, 0);
      if (moved > most) [best, most] = [frame, moved];
    }
    return best;
  };
  const run = async () => {
    const canvas = document.querySelector("canvas");
    const player = new ExercisePlayer(canvas, { data: "/data", accent: "#FF3B30" });
    player.pause();
    for (const [id, { shares }] of Object.entries(clips)) {
      await player.load(id, "${SEX}", shares);
      const clip = await player.library.clip(id, "${SEX}");
      const end = farthest(new Skin(clip, await player.library.rig(clip.header.rig)));
      for (const [n, frame] of [[0, 0], [1, end]]) {
        player.seek(frame);
        // The player draws in the next frame; read the canvas right after it, in the same one.
        const url = await new Promise((done) => requestAnimationFrame(() => done(canvas.toDataURL("image/png"))));
        await send("/still/" + id + "/" + n, url);
      }
    }
    await send("/done", "");
  };
  run().catch((e) => send("/failed", String(e?.stack ?? e)));
`;
const script = await build({
  stdin: { contents: page, resolveDir: root, loader: "ts" },
  bundle: true,
  format: "esm",
  write: false,
  tsconfig: join(root, "tsconfig.json"),
  logLevel: "warning",
});

const profile = await mkdtemp(join(tmpdir(), "exercises-3d-"));
let browser;
let server;
try {
  await new Promise((done, failed) => {
    server = createServer(async (req, res) => {
      try {
        if (req.method === "POST") {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const body = Buffer.concat(chunks).toString();
          if (req.url === "/failed") throw new Error(body);
          const still = req.url.match(/^\/still\/([a-z0-9-]+)\/([01])$/);
          if (still) {
            const png = Buffer.from(body.split(",")[1], "base64");
            await save(`stills/${still[1]}-${still[2]}.webp`, await sharp(png).webp({ quality: 82 }).toBuffer());
          }
          res.end();
          if (req.url === "/done") done();
        } else if (req.url === "/") {
          res.setHeader("Content-Type", "text/html");
          res.end(`<!doctype html><canvas style="width:${STILL}px;height:${STILL}px"></canvas><script type="module" src="/page.js"></script>`);
        } else if (req.url === "/page.js") {
          res.setHeader("Content-Type", "text/javascript");
          res.end(script.outputFiles[0].contents);
        } else if (/^\/data\/[a-z]+\/[A-Za-z0-9_-]+\.(bin|json|jpg)$/.test(req.url)) {
          res.end(await readFile(join(out, req.url.slice("/data/".length))));
        } else {
          res.statusCode = 404;
          res.end();
        }
      } catch (error) {
        res.statusCode = 500;
        res.end();
        failed(error);
      }
    });
    server.listen(0, "127.0.0.1", () => {
      browser = spawn(
        chrome,
        [
          "--headless=new",
          "--no-first-run",
          "--force-device-scale-factor=1",
          // Holds the camera still.
          "--force-prefers-reduced-motion",
          "--enable-unsafe-swiftshader",
          `--user-data-dir=${profile}`,
          `http://127.0.0.1:${server.address().port}/`,
        ],
        { stdio: "ignore" },
      );
      browser.on("error", failed);
      browser.on("exit", () => failed(new Error("Chrome closed before the stills were done")));
    });
    setTimeout(() => failed(new Error("Drawing the stills took longer than two minutes")), 120_000).unref();
  });
} finally {
  if (browser && browser.exitCode === null) {
    await new Promise((gone) => {
      browser.removeAllListeners("exit");
      browser.once("exit", gone);
      browser.kill();
    });
  }
  server?.closeAllConnections();
  server?.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(`${ids.length} exercises, ${rigs.size} bodies, ${equipment.size} pieces of equipment`);
