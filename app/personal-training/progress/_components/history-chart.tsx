"use client"

import React from "react"
import { INK, RED_TEXT } from "@/components/comic"
import { formatDate, setLabel, topSet, type Session } from "../log"

/*
 * Top-set weight per session for one exercise: a single 2px line on a time axis,
 * hairline grid, end label, and a crosshair tooltip (pointer and arrow keys).
 * The session list under the chart is its table view.
 */

const H = 200
const PAD = { top: 18, right: 52, bottom: 26, left: 40 }
const LINE = RED_TEXT
const GRID = "#e5e5e5"

function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) {
    const step = min === 0 ? 1 : Math.max(1, Math.round(min * 0.1))
    return [min - step, min, min + step].filter((v) => v >= 0)
  }
  const raw = (max - min) / (count - 1)
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 100) / 100)
  return ticks
}

export function HistoryChart({ sessions, name }: { sessions: Session[]; name: string }) {
  const wrap = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  const [active, setActive] = React.useState<number | null>(null)

  React.useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const points = sessions.map((s) => ({ date: s.date, t: new Date(`${s.date}T12:00:00`).getTime(), ...topSet(s), sets: s.sets }))
  const ticks = niceTicks(Math.min(...points.map((p) => p.weight)), Math.max(...points.map((p) => p.weight)))
  const yMin = ticks[0]
  const yMax = ticks.at(-1)!
  const tMin = points[0]?.t ?? 0
  const tMax = points.at(-1)?.t ?? 0
  const plotW = Math.max(0, width - PAD.left - PAD.right)
  const plotH = H - PAD.top - PAD.bottom
  const x = (t: number) => PAD.left + (tMax === tMin ? plotW / 2 : ((t - tMin) / (tMax - tMin)) * plotW)
  const y = (w: number) => PAD.top + (yMax === yMin ? plotH / 2 : (1 - (w - yMin) / (yMax - yMin)) * plotH)

  const nearest = (clientX: number) => {
    const rect = wrap.current!.getBoundingClientRect()
    const px = clientX - rect.left
    let best = 0
    points.forEach((p, i) => {
      if (Math.abs(x(p.t) - px) < Math.abs(x(points[best].t) - px)) best = i
    })
    return best
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault()
      const dir = e.key === "ArrowLeft" ? -1 : 1
      setActive((i) => Math.min(points.length - 1, Math.max(0, (i ?? points.length - 1) + (i === null ? 0 : dir))))
    }
    if (e.key === "Escape") setActive(null)
  }

  const last = points.at(-1)
  const hover = active !== null ? points[active] : null
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.weight).toFixed(1)}`).join("")
  const xLabels = points.length > 1 ? [points[0], points.at(-1)!] : points

  return (
    <div
      ref={wrap}
      className="relative select-none outline-none focus-visible:ring-4 focus-visible:ring-black/30"
      style={{ height: H, touchAction: "pan-y" }}
      tabIndex={0}
      role="img"
      aria-label={`${name}: top set weight over ${points.length} session${points.length === 1 ? "" : "s"}${last ? `, latest ${setLabel(last)} kg on ${formatDate(last.date)}` : ""}. Use the arrow keys to read each session.`}
      onPointerMove={(e) => points.length && setActive(nearest(e.clientX))}
      onPointerDown={(e) => points.length && setActive(nearest(e.clientX))}
      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
    >
      {width > 0 && (
        <svg width={width} height={H} aria-hidden className="block">
          {ticks.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} stroke={GRID} strokeWidth={1} />
              <text x={PAD.left - 6} y={y(v)} dy="0.32em" textAnchor="end" fontSize={11} fill="rgba(0,0,0,0.6)">
                {v}
              </text>
            </g>
          ))}
          {xLabels.map((p, i) => (
            <text
              key={p.date}
              x={x(p.t)}
              y={H - 8}
              textAnchor={xLabels.length === 1 ? "middle" : i === 0 ? "start" : "end"}
              fontSize={11}
              fill="rgba(0,0,0,0.6)"
            >
              {formatDate(p.date)}
            </text>
          ))}
          {hover && <line x1={x(hover.t)} x2={x(hover.t)} y1={PAD.top - 6} y2={PAD.top + plotH} stroke="#000" strokeWidth={1} />}
          <path d={path} fill="none" stroke={LINE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => (
            <circle
              key={p.date}
              cx={x(p.t)}
              cy={y(p.weight)}
              r={i === active || p === last ? 5 : 4}
              fill={LINE}
              stroke="#fff"
              strokeWidth={2}
            />
          ))}
          {last && (
            <text x={x(last.t) + 9} y={y(last.weight)} dy="0.32em" fontSize={12} fontWeight={700} fill="#000">
              {last.weight} kg
            </text>
          )}
        </svg>
      )}

      {hover && (
        <div
          className="pointer-events-none absolute z-10 min-w-[8.5rem] border-2 border-black bg-white px-2.5 py-1.5 text-[12px] leading-snug text-black shadow-[3px_3px_0_0_#000]"
          style={{
            top: 4,
            left: Math.min(Math.max(x(hover.t) - 70, 0), Math.max(0, width - 150)),
          }}
        >
          <div className="text-[15px] font-bold tabular-nums">{setLabel(hover)} kg</div>
          <div className="text-black/60">{formatDate(hover.date, true)}</div>
          <div className="mt-0.5 flex items-center gap-1.5 tabular-nums">
            <span aria-hidden className="inline-block h-0.5 w-3" style={{ backgroundColor: LINE }} />
            {hover.sets.map(setLabel).join(" · ")}
          </div>
        </div>
      )}
    </div>
  )
}

/** Shown in place of the chart until there are sessions to plot. */
export function EmptyChart() {
  return (
    <div className="flex h-[120px] items-center justify-center border-2 border-dashed border-black/30 text-sm text-black/60" style={{ backgroundColor: INK.paper }}>
      No sessions logged yet.
    </div>
  )
}
