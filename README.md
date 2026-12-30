# kowito.com

Personal portfolio site for Kowit C. — Digital Craftsman.

## Stack

- **Framework**: Next.js 15 (App Router, static export)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI**: shadcn/ui
- **Icons**: lucide-react
- **Package Manager**: pnpm

## Pages

| Route | Description |
|---|---|
| `/` | Homepage — intro, the Safe wallet and other tools on the site, open source highlights, tech stack, contact |
| `/personal-training` | Machine-only Mon–Wed–Fri workout plan with coaching cues |
| `/personal-training/progress` | Private training log: sign in with a passkey, log every set (weight × reps), see each lift's history |
| `/diet` | Thai street food meal plan with 7-day schedule |
| `/books` | Bookshelf — every book on the shelf in order, with covers, grouped by topic, with store links |
| `/apple-prices` | Apple price check — pick a MacBook Pro, Mac mini or iPhone configuration and compare Apple's prices in Japan, Singapore, Hong Kong, Taiwan and China with Thailand, in baht |
| `/opensource` | Open source work overview (Chopin, kowito-json, chopin-pg, Astroneum) |
| `/opensource/chopin` | Chopin, a web framework for Rust: how it works, quick start, benchmarks and current limits |
| `/opensource/astroneum` | Astroneum, a financial charting library for React: quick start, features and a comparison with TradingView's libraries |
| `/safe` | Safe multisig wallet: open a Safe, see balances, send, approve and complete transactions, manage owners |

## Local Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
pnpm build
```

Outputs a fully static site to `out/`.

## Apple prices

`/apple-prices` reads `app/apple-prices/prices.json`. Refresh it from Apple's online stores with:

```bash
pnpm prices
```

Exchange rates, tax refunds and country notes live in `app/apple-prices/data.ts` and are updated by hand.

## Share cards

Every page has its own 1200×630 card for link previews, drawn with the site's comic kit and committed as an image.

```bash
pnpm og          # redraw all cards
pnpm og books    # only cards whose path contains "books"
```

- **Cards** (title, colours, line of text, alt text) are in `scripts/og/cards.tsx`, the drawings in `scripts/og/art.tsx`. To add a page, add an entry and run `pnpm og`.
- **Output** is `opengraph-image.png` beside each `page.tsx`, which Next.js picks up by itself. Anutta's posts use `public/og/anutta/<slug>.png`; a post without one shares the blog's card.
- **Needs** Chrome installed (or `CHROME_PATH`) and a connection, for the fonts.
- **Titles and descriptions** in previews come from each page's `metadata`; the shared fields are in `lib/open-graph.ts`.

## Exercise demos

Each exercise on `/personal-training` shows start and end stills of a 3D model, and plays the movement live in 3D on tap. They come from [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) (MIT), with gym machines from [gym3d](https://github.com/devteamdrew/gym3d) (MIT).

- **Choosing a demo:** set `clip` on the exercise in `app/personal-training/program.ts` to an id from [their catalogue](https://github.com/cihataykas/talktofit-3d-exercises/blob/main/data/catalog.json), then run `pnpm exercises`. It downloads just the files the program uses into `public/exercises-3d`, writes `clips.json` and draws the stills with Chrome. Everything in that folder is replaced on each run.
- **Code:** the player is copied into `lib/exercise-player` (our changes are marked "kowito.com"), and the card is `app/personal-training/exercise-demo.tsx`. three.js and the 3D files load only when a demo is opened.
- **Updating:** change `COMMIT` in `scripts/exercises-3d.mjs` and copy `web/src/player` from the same commit.
- **Without a 3D match**, an exercise uses photos from `public/exercises` through `img`.

## Safe

`/safe` is a whole Safe{Wallet}-style app on one static page. The Safe and the tab live in the query string, e.g. `/safe?safe=eth:0x…&tab=activity`.

- **Links:** the network prefixes are the ones Safe{Wallet} uses (`eth`, `base`, `arb1`, `oeth`, `matic`, `bnb`, `sep`), so links work in both apps; `pol:` and `bsc:` are accepted too. A bare `/safe?safe=0x…` looks the Safe up on every network, and the address box takes whole Safe{Wallet} links.
- **Code:** UI in `app/safe/_components`, hooks in `app/safe/_hooks`, Safe logic in `lib/safe`. Wallets and data providers load only on this page.
- **Safe Transaction Service:** production requests go through the Cloudflare Pages Function in `functions/api/safe-tx`, which adds the API key. Set `SAFE_API_KEY` (from [developer.safe.global](https://developer.safe.global)) under Pages → Settings → Variables and Secrets. Without it, Safe rate-limits requests.
- **Local development:** `pnpm dev` doesn't run Pages Functions, so it calls Safe directly without a key. To test the function, run `pnpm build` and then `npx wrangler pages dev out`.
- **RPCs:** each network lists keyless public RPCs that allow browser requests, tried in order, so a rate-limited one hands over to the next. `NEXT_PUBLIC_RPC_<chainId>` (optional, at build time) puts your own RPC first.
- **Optional build variables:** `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (adds WalletConnect for mobile wallets) and the `NEXT_PUBLIC_RPC_<chainId>` above.
- **Networks:** Ethereum, Base, Arbitrum, Optimism, Polygon, BNB Smart Chain and Sepolia. To add one, update both `lib/safe/chains.ts` and the `SLUGS` map in the function; `pnpm test` fails if they disagree.
- **Tests:** `pnpm test` checks that transaction hashes match Safe's own SDK for Safe versions 1.0.0–1.5.0, that signatures are encoded the way the Safe accepted them on-chain, link parsing, and the Pages Function.

## Lint

```bash
pnpm lint
```

## Contact

hi@kowito.com

## Training log

`/personal-training/progress` is a private, set-by-set log of the program in `app/personal-training/program.ts`. Only the owner can open it, by signing in with a passkey (Face ID / Touch ID).

- **Code:** page in `app/personal-training/progress`, API in `lib/progress/server.ts`, served by the Pages Function `functions/api/progress/[[path]].ts`. Tables are created on first request; there is no migration step.
- **Cloudflare setup (once):**
  1. Create a D1 database (any name), e.g. `wrangler d1 create kowito-training`.
  2. Pages → Settings → Bindings: add a **D1 database** binding named `DB` pointing at it.
  3. Pages → Settings → Variables and Secrets: add a **secret** `PASSKEY_SETUP_CODE` with a long random value (`openssl rand -base64 24`).
  4. Redeploy, open `/personal-training/progress`, enter the setup code and create the passkey.
- **Who can add a passkey:** with no passkey yet, whoever knows the setup code. Once one exists the code stops working, and more devices are added from inside the log ("Add device").
- **History** is keyed by exercise name, so the same lift on two days shares one history; renaming an exercise starts a new one.
- **Locally:** put `PASSKEY_SETUP_CODE=…` in `.dev.vars`, then `pnpm dev:pages` (static build + `wrangler pages dev` with a local D1). Passkeys made on `localhost` only work there.

