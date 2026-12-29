import type { ReactNode } from "react";
import world from "@amcharts/amcharts5-geodata/worldLow";
import { Camera, Check, Code2, Heart, Lock, Plane as PlaneIcon, type LucideIcon } from "lucide-react";
import { DeviceArt } from "@/app/apple-prices/device-art";
import { countries, home } from "@/app/countries/data";
import { Burst, INK, Sticker, display, halftone } from "@/components/comic";

/*
 * The drawings on the share cards, one per page. Each fills a 560 × 590 box on the right of the card.
 * Same rules as the site: flat inks, thick black outlines, Ben-Day dots.
 */

const BLACK = "#000";
const STEEL = "#D5DCE4";

/** Shared outline for every drawing. */
const line = { stroke: BLACK, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Drawing({ children, className = "absolute inset-0 h-full w-full" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 560 590" className={className} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="4.5" cy="4.5" r="1.9" fill={BLACK} fillOpacity="0.28" />
        </pattern>
      </defs>
      {children}
    </svg>
  );
}

/** A flat black copy of a shape, offset like the site's hard shadows. */
const Shadowed = ({ children, by = 12 }: { children: ReactNode; by?: number }) => (
  <>
    <g transform={`translate(${by} ${by})`} style={{ filter: "brightness(0)" }}>
      {children}
    </g>
    {children}
  </>
);

/** Icon in an inked square. */
const IconTile = ({ icon: Icon, color, className = "" }: { icon: LucideIcon; color: string; className?: string }) => (
  <span className={`grid h-16 w-16 shrink-0 place-items-center border-4 border-black ${className}`} style={{ backgroundColor: color }}>
    <Icon className="h-9 w-9" strokeWidth={2.5} />
  </span>
);

/* ── Home ── */

export function Portrait() {
  return (
    <div className="absolute left-[60px] top-[75px] w-[430px]">
      <div className="rotate-3 border-[6px] border-black p-5 shadow-[14px_14px_0_0_#000]" style={{ backgroundColor: INK.red, ...halftone("rgba(0,0,0,0.2)", 9) }}>
        <div className="relative aspect-square overflow-hidden rounded-full border-[6px] border-black bg-white">
          {/* Cropped to head and shoulders, so the face survives a thumbnail. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="kowito.jpg" alt="" className="absolute left-[-38%] top-[-8%] w-[175%] max-w-none" />
        </div>
      </div>
      <Burst text="HELLO!" className="absolute -right-14 -top-16 w-48" />
      <div className="absolute -bottom-7 left-2 flex gap-3">
        {[
          ["TypeScript", INK.cyan],
          ["Rust", INK.orange],
          ["Solidity", INK.green],
        ].map(([name, color], i) => (
          <Sticker key={name} color={color} className={`border-4 px-3 py-1 text-2xl shadow-[4px_4px_0_0_#000] ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
            {name}
          </Sticker>
        ))}
      </div>
    </div>
  );
}

/* ── Safe ── */

export function Vault() {
  const spokes = Array.from({ length: 5 }, (_, i) => (i * 72 - 90) * (Math.PI / 180));
  const bolts = Array.from({ length: 12 }, (_, i) => i * 30 * (Math.PI / 180));
  const [cx, cy] = [275, 280];
  return (
    <>
      <Drawing>
        <Shadowed by={14}>
          <rect x="95" y="475" width="70" height="42" fill={BLACK} {...line} />
          <rect x="385" y="475" width="70" height="42" fill={BLACK} {...line} />
          <rect x="55" y="70" width="440" height="415" rx="22" fill={STEEL} {...line} strokeWidth={8} />
        </Shadowed>
        <rect x="55" y="70" width="440" height="415" rx="22" fill="url(#dots)" />
        <rect x="85" y="100" width="380" height="355" rx="12" fill="#fff" {...line} />
        {[170, 345].map((y) => (
          <rect key={y} x="40" y={y} width="42" height="62" rx="6" fill={INK.orange} {...line} />
        ))}
        <circle cx={cx} cy={cy} r="158" fill={INK.yellow} {...line} strokeWidth={8} />
        <circle cx={cx} cy={cy} r="158" fill="url(#dots)" />
        {bolts.map((a) => (
          <circle key={a} cx={cx + 136 * Math.cos(a)} cy={cy + 136 * Math.sin(a)} r="8" fill="#fff" {...line} strokeWidth={4} />
        ))}
        <circle cx={cx} cy={cy} r="112" fill="#fff" {...line} />
        {spokes.map((a) => (
          <g key={a}>
            <line x1={cx} y1={cy} x2={cx + 92 * Math.cos(a)} y2={cy + 92 * Math.sin(a)} {...line} strokeWidth={24} />
            <line x1={cx} y1={cy} x2={cx + 92 * Math.cos(a)} y2={cy + 92 * Math.sin(a)} {...line} stroke={INK.red} strokeWidth={12} />
            <circle cx={cx + 92 * Math.cos(a)} cy={cy + 92 * Math.sin(a)} r="16" fill={INK.red} {...line} />
          </g>
        ))}
        <circle cx={cx} cy={cy} r="34" fill={INK.red} {...line} />
        <path d={`M${cx - 14} ${cy - 10} q8 -12 20 -10`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </Drawing>
      {/* The multisig idea in one glance: enough owners sign, the safe opens. */}
      <div className="absolute bottom-[38px] right-[6px] flex flex-col items-end gap-3">
        {["Signed", "Signed"].map((label, i) => (
          <Sticker key={i} color={INK.green} className={`gap-2 border-4 px-4 py-1.5 text-3xl shadow-[5px_5px_0_0_#000] ${i ? "rotate-2" : "-rotate-3"}`}>
            <Check className="h-8 w-8" strokeWidth={4} />
            {label}
          </Sticker>
        ))}
      </div>
    </>
  );
}

/* ── Open source ── */

export function Crates({ items }: { items: { name: string; note: string; icon: LucideIcon; color: string }[] }) {
  return (
    <div className="absolute inset-x-[30px] top-[52px] flex flex-col gap-6">
      {items.map(({ name, note, icon, color }, i) => (
        <div
          key={name}
          className={`flex items-center gap-5 border-[5px] border-black px-5 py-4 shadow-[9px_9px_0_0_#000] ${["-rotate-2 -translate-x-3", "rotate-1 translate-x-5", "-rotate-1 -translate-x-1", "rotate-2 translate-x-3"][i % 4]}`}
          style={{ backgroundColor: color, ...halftone("rgba(0,0,0,0.16)", 9) }}
        >
          <IconTile icon={icon} color="#fff" />
          <span>
            <span className={`${display} block text-[46px] leading-none`}>{name}</span>
            <span className="mt-1 block text-[23px] font-bold leading-none">{note}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Astroneum ── */

export function Candles() {
  // [wick top, body top, body bottom, wick bottom], in drawing units from the top.
  const candles = [
    [330, 370, 450, 480],
    [300, 330, 400, 440],
    [310, 340, 420, 455],
    [220, 250, 370, 400],
    [170, 200, 280, 310],
    [180, 215, 290, 330],
    [80, 110, 240, 270],
  ];
  const falling = [2, 5];
  return (
    <Drawing>
      <g transform="rotate(-3 280 295)">
        <Shadowed by={14}>
          <rect x="6" y="40" width="548" height="500" fill="#fff" {...line} strokeWidth={8} />
        </Shadowed>
        {[140, 240, 340, 440].map((y) => (
          <path key={y} d={`M14 ${y} H546`} stroke={BLACK} strokeOpacity="0.18" strokeWidth={4} strokeDasharray="14 12" />
        ))}
        {candles.map(([high, top, bottom, low], i) => {
          const x = 40 + i * 71;
          return (
            <g key={x}>
              <path d={`M${x + 23} ${high} V${low}`} {...line} />
              <rect x={x} y={top} width="46" height={bottom - top} fill={falling.includes(i) ? INK.red : INK.green} {...line} />
              <rect x={x} y={top} width="46" height={bottom - top} fill="url(#dots)" />
            </g>
          );
        })}
        <path d="M34 478 C140 440 210 450 290 370 S430 280 526 190" fill="none" stroke={BLACK} strokeWidth={17} strokeLinecap="round" />
        <path d="M34 478 C140 440 210 450 290 370 S430 280 526 190" fill="none" stroke={INK.yellow} strokeWidth={7} strokeLinecap="round" />
      </g>
    </Drawing>
  );
}

/* ── Chopin ── */

function Note({ x, y, color, flip, pair }: { x: number; y: number; color: string; flip?: boolean; pair?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${flip ? 10 : -8})`}>
      <Shadowed by={7}>
        {pair ? (
          <>
            <path d="M22 0 V-112 L112 -132 V-20 H98 V-92 L36 -78 V0 Z" fill={color} {...line} />
            <ellipse cx="12" cy="2" rx="27" ry="20" transform="rotate(-18 12 2)" fill={color} {...line} />
            <ellipse cx="88" cy="-18" rx="27" ry="20" transform="rotate(-18 88 -18)" fill={color} {...line} />
          </>
        ) : (
          <>
            <path d="M22 0 V-120 Q34 -92 62 -82 Q82 -66 66 -32 Q64 -58 36 -66 V0 Z" fill={color} {...line} />
            <ellipse cx="12" cy="2" rx="27" ry="20" transform="rotate(-18 12 2)" fill={color} {...line} />
          </>
        )}
      </Shadowed>
    </g>
  );
}

export function Piano() {
  const white = 8;
  const w = 66;
  const staff = [0, 1, 2, 3, 4].map((i) => {
    const y = 96 + i * 30;
    return `M-70 ${y + 40} C90 ${y - 70} 230 ${y + 110} 380 ${y + 10} S600 ${y - 60} 660 ${y - 20}`;
  });
  return (
    <>
      <Drawing>
        {staff.map((d) => (
          <path key={d} d={d} fill="none" stroke={BLACK} strokeWidth={5} />
        ))}
        <Note x={60} y={190} color={INK.cyan} />
        <Note x={205} y={222} color={INK.pink} pair flip />
        <Note x={420} y={165} color={INK.green} />
        <g transform="rotate(-5 280 450)">
          <Shadowed by={14}>
            <rect x="2" y="300" width={white * w + 28} height="250" fill={INK.purple} {...line} strokeWidth={8} />
          </Shadowed>
          <rect x="2" y="300" width={white * w + 28} height="36" fill="url(#dots)" />
          {Array.from({ length: white }, (_, i) => (
            <path key={i} d={`M${16 + i * w} 336 h${w} v190 q0 10 -10 10 h${-(w - 20)} q-10 0 -10 -10 Z`} fill={i === 2 || i === 5 ? INK.yellow : "#fff"} {...line} />
          ))}
          {[0, 1, 3, 4, 5].map((i) => (
            <g key={i}>
              <rect x={16 + (i + 1) * w - 21} y="336" width="42" height="116" rx="4" fill="#111" {...line} />
              <path d={`M${16 + (i + 1) * w - 9} 348 v72`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </g>
      </Drawing>
      <Burst text="RUST!" color="#fff" className="absolute -bottom-1 right-[-22px] w-44" />
    </>
  );
}

/* ── Apple prices ── */

function PriceTag({ flag, price, className }: { flag: string; price: string; className: string }) {
  return (
    <span
      className={`${display} absolute inline-flex items-center gap-2.5 border-4 border-black bg-white py-1.5 pl-3 pr-4 text-[40px] leading-none shadow-[6px_6px_0_0_#000] ${className}`}
    >
      <span className="h-4 w-4 rounded-full border-[3px] border-black" style={{ backgroundColor: INK.paper }} />
      <span className="text-[36px]">{flag}</span>
      {price}
    </span>
  );
}

export function Devices() {
  return (
    <>
      <DeviceArt device="macbook-pro" className="absolute left-[10px] top-[60px] w-[500px] text-black drop-shadow-[10px_10px_0_#000]" />
      <DeviceArt device="mac-mini" className="absolute left-[-26px] top-[335px] w-[330px] text-black drop-shadow-[8px_8px_0_#000]" />
      <DeviceArt device="iphone" className="absolute left-[215px] top-[290px] w-[420px] text-black drop-shadow-[9px_9px_0_#000]" />
      <PriceTag flag="🇯🇵" price="¥" className="left-[8px] top-[34px] -rotate-6" />
      <PriceTag flag="🇸🇬" price="S$" className="right-[8px] top-[60px] rotate-6" />
      <PriceTag flag="🇭🇰" price="HK$" className="left-[-20px] top-[310px] rotate-3" />
      <PriceTag flag="🇹🇼" price="NT$" className="bottom-[42px] left-[70px] -rotate-3" />
      <PriceTag flag="🇹🇭" price="฿" className="bottom-[130px] right-[-6px] -rotate-6 bg-[#FFD400]" />
    </>
  );
}

/* ── Countries ── */

const RAD = Math.PI / 180;

/** Orthographic projection centred between Bangkok and the rest of Asia. `z` is negative on the far side. */
function project(lon: number, lat: number, r: number): { x: number; y: number; z: number } {
  const [lon0, lat0] = [home.lon * RAD, 18 * RAD];
  const [l, p] = [lon * RAD - lon0, lat * RAD];
  return {
    x: r * Math.cos(p) * Math.sin(l),
    y: -r * (Math.cos(lat0) * Math.sin(p) - Math.sin(lat0) * Math.cos(p) * Math.cos(l)),
    z: Math.sin(lat0) * Math.sin(p) + Math.cos(lat0) * Math.cos(p) * Math.cos(l),
  };
}

type Ring = number[][];

/** Rings that dip over the horizon are pinned to the globe's edge there, which reads right once the edge is inked. */
function ringPath(ring: Ring, r: number): string {
  const pts = ring.map(([lon, lat]) => project(lon, lat, r));
  if (pts.every((p) => p.z <= 0)) return "";
  return `M${pts
    .map(({ x, y, z }) => {
      const k = z > 0 ? 1 : r / Math.hypot(x, y);
      return `${(x * k).toFixed(1)} ${(y * k).toFixed(1)}`;
    })
    .join("L")}Z`;
}

/** Great circle from Bangkok, lifted off the surface so it arcs like a flight. Stops at the globe's edge. */
function route(lon: number, lat: number, r: number): string {
  const vec = (lo: number, la: number) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
  const [a, b] = [vec(home.lon, home.lat), vec(lon, lat)];
  const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const [ka, kb] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
    const v = a.map((n, j) => n * ka + b[j] * kb);
    const p = project(Math.atan2(v[1], v[0]) / RAD, Math.asin(v[2]) / RAD, r * (1 + 0.12 * Math.sin(Math.PI * t)));
    if (p.z < 0 || Math.hypot(p.x, p.y) > r) break;
    pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  return `M${pts.join("L")}`;
}

export function Globe() {
  const R = 262;
  const status = new Map(countries.map((c) => [c.code, c.visited ? INK.red : INK.yellow]));
  const land = (world.features as { id?: string | number; geometry: { type: string; coordinates: unknown } }[])
    .filter((f) => f.id !== "AQ")
    .map((f) => {
      const polygons = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) as Ring[][];
      return { id: String(f.id), d: polygons.flatMap((rings) => rings.map((ring) => ringPath(ring, R))).join("") };
    })
    .filter((f) => f.d);
  const stops = countries.filter((c) => c.visited).map((c) => c.cities[0]);
  const bkk = project(home.lon, home.lat, R);
  return (
    <>
      <Drawing>
        <defs>
          <radialGradient id="sea" cx="38%" cy="32%">
            <stop offset="0" stopColor="#7DD3FC" />
            <stop offset="0.6" stopColor="#2F8DE4" />
            <stop offset="1" stopColor="#1D5FB8" />
          </radialGradient>
        </defs>
        <circle cx="292" cy="309" r={R} fill={BLACK} />
        <g transform="translate(280 295)">
          <circle r={R} fill="url(#sea)" />
          {land.map(({ id, d }) => (
            <path key={id} d={d} fill={status.get(id) ?? "#FFF4D6"} stroke={BLACK} strokeWidth={1.8} strokeLinejoin="round" />
          ))}
          <circle r={R} fill="url(#dots)" opacity={0.45} />
          <circle r={R} fill="none" stroke={BLACK} strokeWidth={9} />
          {stops.map((s) => (
            <g key={s.name} fill="none" strokeLinecap="round">
              <path d={route(s.lon, s.lat, R)} stroke={BLACK} strokeWidth={8} />
              <path d={route(s.lon, s.lat, R)} stroke="#fff" strokeWidth={3.5} />
            </g>
          ))}
          {stops.map((s) => {
            const p = project(s.lon, s.lat, R);
            return p.z > 0 && <circle key={s.name} cx={p.x} cy={p.y} r="7" fill={INK.yellow} stroke={BLACK} strokeWidth={3.5} />;
          })}
          <circle cx={bkk.x} cy={bkk.y} r="13" fill={INK.green} stroke={BLACK} strokeWidth={5} />
        </g>
      </Drawing>
      <Burst text="ZOOM!" color="#fff" className="absolute -right-5 top-1 w-44" />
    </>
  );
}

/* ── Books ── */

export function Covers({ covers }: { covers: string[] }) {
  const spots = [
    "left-[-14px] top-[30px] -rotate-[9deg]",
    "left-[178px] top-[8px] rotate-[3deg]",
    "left-[372px] top-[40px] rotate-[10deg]",
    "left-[24px] top-[300px] rotate-[6deg]",
    "left-[206px] top-[290px] -rotate-[4deg]",
    "left-[384px] top-[318px] -rotate-[9deg]",
  ];
  return (
    <>
      {covers.map((cover, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={cover} src={cover.slice(1)} alt="" className={`absolute h-[262px] w-[178px] border-[5px] border-black object-cover shadow-[9px_9px_0_0_#000] ${spots[i]}`} />
      ))}
    </>
  );
}

/* ── Training ── */

export function Dumbbell() {
  const plate = (x: number, h: number, w: number, fill: string) => <rect key={x} x={x} y={295 - h / 2} width={w} height={h} rx={14} fill={fill} {...line} strokeWidth={8} />;
  return (
    <>
      <Burst text="" color="#fff" className="absolute left-[-30px] top-[-20px] w-[620px]" />
      <Drawing>
        <g transform="rotate(-24 280 295)">
          <Shadowed by={12}>
            <rect x="6" y="272" width="548" height="46" rx="14" fill={STEEL} {...line} strokeWidth={8} />
            {plate(28, 170, 48, INK.cyan)}
            {plate(76, 270, 66, INK.red)}
            {plate(484, 170, 48, INK.cyan)}
            {plate(418, 270, 66, INK.red)}
          </Shadowed>
          {[76, 418].map((x) => (
            <g key={x}>
              <rect x={x} y="160" width="66" height="270" rx="14" fill="url(#dots)" />
              <path d={`M${x + 17} 184 v96`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
            </g>
          ))}
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M${170 + i * 21} 282 l14 26`} stroke={BLACK} strokeWidth={4} strokeLinecap="round" />
          ))}
        </g>
      </Drawing>
      <Sticker color={INK.green} className="absolute bottom-[64px] right-[14px] -rotate-3 border-4 px-4 py-1.5 text-3xl shadow-[5px_5px_0_0_#000]">
        One more rep!
      </Sticker>
    </>
  );
}

export function Logbook() {
  return (
    <>
      <div className="absolute left-[62px] top-[48px] w-[410px] rotate-[4deg] border-[6px] border-black bg-white shadow-[14px_14px_0_0_#000]">
        <div className="flex h-[74px] items-center justify-evenly border-b-[6px] border-black" style={{ backgroundColor: INK.red, ...halftone("rgba(0,0,0,0.2)", 9) }}>
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className="-mt-14 h-16 w-4 rounded-full border-4 border-black bg-white" />
          ))}
        </div>
        {[3, 3, 2, 1].map((done, row) => (
          <div key={row} className="flex items-center gap-4 border-b-4 border-dashed border-black/30 px-6 py-[21px] last:border-0">
            <span className={`${display} w-20 text-[34px] leading-none`}>Set {row + 1}</span>
            {[0, 1, 2].map((i) => (
              <span key={i} className="grid h-14 w-14 place-items-center border-4 border-black" style={{ backgroundColor: i < done ? INK.green : "#fff" }}>
                {i < done && <Check className="h-10 w-10" strokeWidth={4.5} />}
              </span>
            ))}
          </div>
        ))}
      </div>
      <Drawing>
        <g transform="translate(372 372) rotate(8)">
          <Shadowed by={9}>
            <path d="M38 72 V44 a42 42 0 0 1 84 0 V72" fill="none" {...line} strokeWidth={30} />
            <rect x="8" y="68" width="144" height="114" rx="14" fill={INK.yellow} {...line} strokeWidth={8} />
          </Shadowed>
          <path d="M38 72 V44 a42 42 0 0 1 84 0 V72" fill="none" stroke={STEEL} strokeWidth={15} />
          <rect x="8" y="68" width="144" height="114" rx="14" fill={INK.yellow} {...line} strokeWidth={8} />
          <rect x="8" y="68" width="144" height="114" rx="14" fill="url(#dots)" />
          <circle cx="80" cy="114" r="15" fill={BLACK} />
          <path d="M80 118 V148" stroke={BLACK} strokeWidth={13} strokeLinecap="round" />
        </g>
      </Drawing>
    </>
  );
}

/* ── Diet ── */

function Skewer({ x, tilt, color }: { x: number; tilt: number; color: string }) {
  return (
    <g transform={`translate(${x} 60) rotate(${tilt} 0 420)`}>
      <Shadowed by={9}>
        <rect x="-6" y="-46" width="12" height="440" rx="6" fill="#F3C98B" {...line} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M-44 ${8 + i * 66} q-8 -26 20 -28 h50 q26 4 18 30 q10 26 -16 30 h-54 q-26 -4 -18 -32 Z`} fill={color} {...line} />
        ))}
      </Shadowed>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} stroke="#5B2412" strokeWidth={7} strokeLinecap="round">
          <path d={`M-22 ${-4 + i * 66} l14 26`} />
          <path d={`M2 ${-4 + i * 66} l14 26`} />
          <path d={`M-30 ${-6 + i * 66} h14`} stroke="#fff" strokeWidth={5} />
        </g>
      ))}
    </g>
  );
}

const Egg = ({ x, y, tilt }: { x: number; y: number; tilt: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <Shadowed by={7}>
      <path d="M0 -54 C32 -54 46 -8 46 14 C46 40 26 54 0 54 C-26 54 -46 40 -46 14 C-46 -8 -32 -54 0 -54Z" fill="#fff" {...line} />
    </Shadowed>
    <circle cy="12" r="25" fill={INK.orange} {...line} strokeWidth={5} />
    <path d="M-10 4 q4 -8 12 -8" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);

export function StreetFood() {
  return (
    <Drawing>
      <Skewer x={215} tilt={-24} color="#C4562B" />
      <Skewer x={290} tilt={-2} color="#D96B33" />
      <Skewer x={365} tilt={20} color="#C4562B" />
      {/* Rice bowl in front, eggs tucked in beside it */}
      <Shadowed by={12}>
        <path d="M96 392 Q110 316 190 322 Q236 280 300 306 Q372 288 404 336 Q462 340 468 392 Z" fill="#fff" {...line} />
        <path d="M70 390 H494 Q486 520 372 548 H192 Q78 520 70 390 Z" fill={INK.cyan} {...line} strokeWidth={8} />
      </Shadowed>
      <path d="M96 392 Q110 316 190 322 Q236 280 300 306 Q372 288 404 336 Q462 340 468 392 Z" fill="#fff" {...line} />
      {[
        [160, 352], [205, 340], [252, 330], [300, 336], [345, 330], [390, 356], [230, 366], [320, 368], [430, 372], [130, 376],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l${i % 2 ? 14 : 10} ${i % 3 ? 7 : -7}`} stroke={BLACK} strokeWidth={4} strokeLinecap="round" />
      ))}
      <Egg x={150} y={340} tilt={-16} />
      <Egg x={424} y={336} tilt={14} />
      <path d="M70 390 H494 Q486 520 372 548 H192 Q78 520 70 390 Z" fill={INK.cyan} {...line} strokeWidth={8} />
      <path d="M70 390 H494 Q486 520 372 548 H192 Q78 520 70 390 Z" fill="url(#dots)" />
      <path d="M100 440 q24 -24 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t24 -10" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    </Drawing>
  );
}

/* ── Anutta ── */

export function Suitcase() {
  return (
    <>
      <Drawing>
        <Shadowed by={14}>
          <path d="M210 150 V88 q0 -22 22 -22 h96 q22 0 22 22 V150" fill="none" {...line} strokeWidth={26} />
          <rect x="60" y="146" width="440" height="350" rx="34" fill={INK.cyan} {...line} strokeWidth={8} />
          <circle cx="135" cy="512" r="20" fill={BLACK} />
          <circle cx="425" cy="512" r="20" fill={BLACK} />
        </Shadowed>
        <path d="M210 146 V88 q0 -22 22 -22 h96 q22 0 22 22 V146" fill="none" stroke={INK.yellow} strokeWidth={12} />
        <rect x="60" y="146" width="440" height="350" rx="34" fill="url(#dots)" />
        {[118, 412].map((x) => (
          <rect key={x} x={x} y="146" width="30" height="350" fill={INK.yellow} {...line} />
        ))}
      </Drawing>
      <div className="absolute left-[172px] top-[178px] -rotate-6">
        <span className="grid h-[138px] w-[138px] place-items-center rounded-full border-[6px] border-black" style={{ backgroundColor: INK.pink }}>
          <PlaneIcon className="h-20 w-20" fill="#fff" strokeWidth={2} />
        </span>
      </div>
      <IconTile icon={Code2} color={INK.green} className="absolute left-[308px] top-[212px] h-[96px] w-[96px] rotate-6 border-[5px] [&>svg]:h-14 [&>svg]:w-14" />
      <Sticker color="#fff" className="absolute left-[166px] top-[352px] rotate-3 border-[5px] px-4 py-1.5 text-3xl shadow-none">BKK → HKG</Sticker>
      <IconTile icon={Heart} color={INK.red} className="absolute left-[200px] top-[420px] h-[58px] w-[58px] -rotate-6 [&>svg]:fill-white" />
      <IconTile icon={Camera} color={INK.yellow} className="absolute left-[318px] top-[414px] h-[62px] w-[62px] rotate-6 [&>svg]:fill-white" />
      <Burst text="GO!" className="absolute -right-4 top-0 w-44" />
    </>
  );
}

export function PrivateDeck() {
  return (
    <>
      <Drawing>
        <Shadowed by={12}>
          <path d="M280 430 L170 556 M280 430 L390 556 M280 40 V84" fill="none" {...line} strokeWidth={20} />
          <rect x="36" y="84" width="488" height="342" fill="#fff" {...line} strokeWidth={8} />
        </Shadowed>
        <rect x="22" y="66" width="516" height="38" rx="8" fill={INK.yellow} {...line} strokeWidth={7} />
        {/* A chart nobody gets to read */}
        {[92, 150, 208, 266, 324, 382, 440].map((x, i) => (
          <rect key={x} x={x} y={390 - [70, 120, 96, 160, 136, 200, 230][i]} width="36" height={[70, 120, 96, 160, 136, 200, 230][i]} fill={[INK.cyan, INK.pink][i % 2]} fillOpacity={0.45} stroke={BLACK} strokeOpacity={0.35} strokeWidth={4} />
        ))}
      </Drawing>
      <div className="absolute left-[176px] top-[146px] grid h-[208px] w-[208px] place-items-center rounded-full border-[8px] border-black shadow-[8px_8px_0_0_#000]" style={{ backgroundColor: INK.red, ...halftone("rgba(0,0,0,0.2)", 9) }}>
        <Lock className="h-28 w-28" fill={INK.yellow} strokeWidth={2} />
      </div>
      <Burst text="SHH!" className="absolute -right-6 bottom-[70px] w-48" />
    </>
  );
}

const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Shadowed by={8}>
      <path d="M0 60 a32 32 0 0 1 10 -62 a48 48 0 0 1 88 -18 a40 40 0 0 1 62 30 a28 28 0 0 1 2 50 Z" fill="#fff" {...line} />
    </Shadowed>
  </g>
);

/** A double-decker: two full rows of windows, four engines (two on the near wing). */
export function Superjumbo() {
  const body = "M8 214 L128 150 Q150 140 186 138 H438 Q506 140 548 190 Q572 218 566 232 Q556 258 500 266 L470 270 H170 Q84 262 8 226 Z";
  return (
    <Drawing>
      <Cloud x={20} y={86} s={0.9} />
      <Cloud x={380} y={480} s={1.05} />
      <Cloud x={-30} y={470} s={0.75} />
      <g transform="translate(-38 80) rotate(-12 280 210) scale(1.04)">
        <Shadowed by={12}>
          <path d="M300 176 L176 40 H212 L402 168 Z" fill={STEEL} {...line} />
          <path d="M22 206 L-20 60 H48 L152 146 Z" fill={INK.red} {...line} strokeWidth={7} />
          <path d={body} fill="#fff" {...line} strokeWidth={8} />
          <path d="M44 222 L-34 258 H4 L110 236 Z" fill={STEEL} {...line} />
          <path d="M392 238 H232 L80 398 H132 Z" fill={STEEL} {...line} strokeWidth={7} />
          <rect x="238" y="288" width="92" height="46" rx="20" fill={INK.red} {...line} />
          <rect x="152" y="342" width="84" height="42" rx="19" fill={INK.red} {...line} />
        </Shadowed>
        <path d="M22 206 L-20 60 H48 L152 146 Z" fill="url(#dots)" />
        <path d="M8 226 Q84 262 170 270 H470 L500 266 Q536 260 556 246 Q470 252 400 250 H150 Q70 244 8 226 Z" fill={INK.yellow} {...line} strokeWidth={4} />
        <path d="M392 238 H232 L80 398 H132 Z" fill={STEEL} {...line} strokeWidth={7} />
        <path d="M392 238 H232 L80 398 H132 Z" fill="url(#dots)" />
        {[
          [238, 288, 92, 46],
          [152, 342, 84, 42],
        ].map(([x, y, w, h]) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height={h} rx="20" fill={INK.red} {...line} />
            <rect x={x + w - 22} y={y} width="22" height={h} rx="11" fill={BLACK} />
          </g>
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <circle key={`u${i}`} cx={180 + i * 20} cy="166" r="6" fill={INK.cyan} stroke={BLACK} strokeWidth={3.5} />
        ))}
        {Array.from({ length: 18 }, (_, i) => (
          <circle key={`m${i}`} cx={150 + i * 20} cy="204" r="6" fill={INK.cyan} stroke={BLACK} strokeWidth={3.5} />
        ))}
        <path d="M506 172 L534 196 L512 204 L494 186 Z" fill={INK.cyan} {...line} strokeWidth={5} />
      </g>
    </Drawing>
  );
}

export function HarbourSkyline() {
  /** A tower with a grid of lit windows. */
  const tower = (x: number, top: number, w: number, fill: string, lit: string = INK.yellow) => (
    <g key={x}>
      <rect x={x} y={top} width={w} height={440 - top} fill={fill} {...line} />
      {Array.from({ length: Math.floor((420 - top) / 30) }, (_, r) =>
        Array.from({ length: Math.floor((w - 14) / 20) }, (_, c) => (
          <rect key={`${r}-${c}`} x={x + 11 + c * 20} y={top + 16 + r * 30} width="10" height="15" fill={(r * 3 + c * 5 + x) % 4 ? lit : "#111"} />
        )),
      )}
    </g>
  );
  return (
    <Drawing>
      <defs>
        {/* The slanted field behind the drawing (see Backdrop in cards.tsx), so the water stops at its edge. */}
        <clipPath id="shore">
          <path d="M53 -20 H580 V610 H-27 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#shore)">
        <circle cx="420" cy="128" r="84" fill={INK.yellow} {...line} strokeWidth={7} />
        <circle cx="420" cy="128" r="84" fill="url(#dots)" />
        <path d="M-60 440 V330 Q20 230 110 280 Q200 190 300 262 Q400 210 480 286 Q560 260 640 330 V440 Z" fill={INK.green} {...line} />
        <path d="M-60 440 V330 Q20 230 110 280 Q200 190 300 262 Q400 210 480 286 Q560 260 640 330 V440 Z" fill="url(#dots)" />
        {tower(-34, 270, 66, INK.pink)}
        {tower(34, 214, 58, "#fff", INK.cyan)}
        {/* Tapered tower with a crown */}
        <path d="M104 440 V120 L118 84 H160 L174 120 V440 Z" fill={STEEL} {...line} />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M116 ${136 + i * 30} h46`} stroke={BLACK} strokeWidth={5} />
        ))}
        <path d="M124 84 V62 M139 84 V56 M154 84 V62" {...line} />
        {tower(184, 250, 60, INK.orange)}
        {/* The faceted one, all triangles */}
        <path d="M254 440 V190 L296 120 L338 176 V440 Z" fill={INK.cyan} {...line} />
        <path d="M296 120 V50 M254 190 L338 280 L254 370 L338 440 M338 176 L254 280 L338 370 L254 440 M254 280 H338 M254 370 H338" fill="none" {...line} strokeWidth={5} />
        {tower(350, 262, 60, "#fff", INK.pink)}
        {tower(420, 226, 62, INK.purple)}
        {tower(492, 290, 90, INK.pink)}
        {/* Harbour, wider than the drawing so it runs off the card */}
        <rect x="-140" y="438" width="800" height="220" fill="#2F8DE4" {...line} strokeWidth={7} />
        <rect x="-140" y="438" width="800" height="220" fill="url(#dots)" />
        {[470, 512, 556].map((y, r) => (
          <path key={y} d={`M${-120 + r * 26} ${y} ${"q18 -14 36 0 t36 0 m30 0 ".repeat(8)}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        ))}
      </g>
      {/* Red-sailed junk */}
      <g transform="translate(150 300)">
        <Shadowed by={9}>
          <path d="M66 196 V36 M150 196 V-8 M226 196 V56" fill="none" {...line} strokeWidth={10} />
          <path d="M66 44 Q6 90 20 170 L96 180 Q104 100 66 44 Z" fill={INK.red} {...line} />
          <path d="M150 0 Q76 70 98 178 L204 182 Q212 80 150 0 Z" fill={INK.red} {...line} />
          <path d="M226 62 Q196 110 206 178 L272 172 Q274 108 226 62 Z" fill={INK.red} {...line} />
          <path d="M-12 188 H306 L274 252 H34 Z" fill="#8A4B22" {...line} strokeWidth={7} />
        </Shadowed>
        <path d="M34 92 Q66 84 97 92 M22 130 Q60 122 100 132 M118 50 Q152 42 188 52 M102 92 Q152 82 204 94 M96 136 Q150 126 208 140 M208 108 Q238 100 268 108 M204 142 Q240 134 272 142" fill="none" {...line} strokeWidth={5} />
        <path d="M14 212 H286" stroke={INK.yellow} strokeWidth={8} strokeLinecap="round" />
      </g>
    </Drawing>
  );
}
