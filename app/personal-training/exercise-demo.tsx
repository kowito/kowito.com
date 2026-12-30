"use client"

import React from "react"
import Image from "next/image"
import { Pause, Play, X } from "lucide-react"
import { INK, buttonClass, halftone, ink } from "@/components/comic"
import type { ExercisePlayer } from "@/lib/exercise-player"
import clips from "./clips.json"

/*
 * The demo on top of an exercise: start and end stills, and on tap the same movement live in 3D.
 * The player, three.js and the 3D files load on that tap, so the page itself stays light.
 */

type Clip = { shares: number[]; mistakes: { id: string; label: string; region: string }[] }

const stage = { backgroundColor: "#DDF3FD", ...halftone("rgba(0,0,0,0.07)", 7) }

/** Closes the player that is open now: a phone has no graphics memory to spare for two. */
let closeOpen: (() => void) | undefined

const chip = (on: boolean) =>
  `border-2 border-black px-2 py-1 text-left text-[12px] font-bold leading-tight text-black transition-[transform,box-shadow] motion-reduce:transition-none ${
    on ? "translate-x-[2px] translate-y-[2px]" : "bg-white shadow-[2px_2px_0_0_#000]"
  }`

function LivePlayer({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const { shares, mistakes } = (clips as Record<string, Clip>)[id]
  const box = React.useRef<HTMLDivElement>(null)
  const player = React.useRef<ExercisePlayer | null>(null)
  const [status, setStatus] = React.useState<"loading" | "ready" | "failed">("loading")
  const [playing, setPlaying] = React.useState(true)
  const [slow, setSlow] = React.useState(false)
  const [mistake, setMistake] = React.useState<string | null>(null)

  // Opening this one may close another further up, which moves the page. Stay with the one just tapped.
  React.useLayoutEffect(() => {
    // The braces matter: newer browsers return a promise here, which React would take for a clean-up.
    box.current?.scrollIntoView({ block: "nearest" })
  }, [])

  React.useEffect(() => {
    const canvas = document.createElement("canvas")
    canvas.className = "absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
    canvas.setAttribute("role", "img")
    canvas.setAttribute("aria-label", `${name} in 3D`)
    box.current?.append(canvas)
    let gone = false
    let live: ExercisePlayer | null = null
    const start = async () => {
      const { ExercisePlayer } = await import("@/lib/exercise-player")
      if (gone) return
      live = new ExercisePlayer(canvas, { data: "/exercises-3d", accent: INK.red })
      await live.load(id, "male", shares)
      if (gone) return
      player.current = live
      setStatus("ready")
    }
    start().catch((error) => {
      if (gone) return
      console.error(error)
      setStatus("failed")
    })
    return () => {
      gone = true
      player.current = null
      live?.dispose()
      canvas.remove()
    }
  }, [id, name, shares])

  // Plays only while it is on screen, to save the battery.
  React.useEffect(() => {
    const live = player.current
    if (status !== "ready" || !live || !box.current) return
    if (!playing) return live.pause()
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? live.play() : live.pause()))
    seen.observe(box.current)
    return () => seen.disconnect()
  }, [status, playing])

  const show = (next: Clip["mistakes"][number] | null) => {
    setMistake(next?.id ?? null)
    player.current?.compare(next)
  }

  return (
    <div>
      <div ref={box} className={`relative aspect-square scroll-mb-44 scroll-mt-4 overflow-hidden sm:aspect-[4/3] ${ink}`} style={stage}>
        {status !== "ready" && (
          <div className="absolute inset-0 grid place-items-center">
            <Image src={`/exercises-3d/stills/${id}-0.webp`} alt="" fill sizes="640px" className="object-contain opacity-40" />
            <p role="status" className="relative border-2 border-black bg-white px-3 py-1.5 text-center text-[13px] font-bold text-black">
              {status === "loading" ? "Loading 3D…" : "The 3D demo couldn’t load. Close it and try again."}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the 3D demo"
          className="absolute right-2 top-2 z-10 grid h-10 w-10 place-items-center border-2 border-black bg-white text-black shadow-[2px_2px_0_0_#000]"
        >
          <X className="h-5 w-5" strokeWidth={3} />
        </button>
      </div>

      {status === "ready" && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => setPlaying(!playing)} className={buttonClass("sm", "min-w-[6.5rem] bg-[#FFD400]")}>
              {playing ? <Pause className="h-4 w-4" strokeWidth={3} /> : <Play className="h-4 w-4" strokeWidth={3} />}
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              aria-pressed={slow}
              onClick={() => {
                if (player.current) player.current.speed = slow ? 1 : 0.5
                setSlow(!slow)
              }}
              className={buttonClass("sm", slow ? "bg-[#4CC9F0]" : undefined)}
            >
              Half speed
            </button>
            <span className="text-[12px] text-black/60">Drag sideways to turn it</span>
          </div>
          <div>
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-black/60">Good form vs common mistakes</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={mistake === null}
                onClick={() => show(null)}
                className={chip(mistake === null)}
                style={mistake === null ? { backgroundColor: INK.green } : undefined}
              >
                Good form
              </button>
              {mistakes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={mistake === m.id}
                  onClick={() => show(m)}
                  className={chip(mistake === m.id)}
                  style={mistake === m.id ? { backgroundColor: "#FF8A80" } : undefined}
                >
                  ✗ {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function ExerciseDemo({ id, name, note, compact }: { id: string; name: string; note?: string; compact?: boolean }) {
  const [open, setOpen] = React.useState(false)

  return (
    <div className={`mb-4 ${compact && !open ? "max-w-xs" : ""}`}>
      {open ? (
        <LivePlayer id={id} name={name} onClose={() => setOpen(false)} />
      ) : (
        <button
          type="button"
          aria-label={`Play ${name} in 3D`}
          onClick={() => {
            closeOpen?.()
            closeOpen = () => setOpen(false)
            setOpen(true)
          }}
          className="group relative block w-full"
        >
          <span className="grid grid-cols-2 gap-3">
            {[0, 1].map((n) => (
              <span key={n} className={`relative block aspect-square overflow-hidden ${ink} ${n === 0 ? "-rotate-1" : "rotate-1"}`} style={stage}>
                <Image
                  src={`/exercises-3d/stills/${id}-${n}.webp`}
                  alt={`${name}, ${n === 0 ? "start" : "end"} position`}
                  fill
                  sizes="(max-width: 640px) 45vw, 320px"
                  className="object-contain"
                />
                <span
                  className="absolute left-1 top-1 border-2 border-black px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wider text-black"
                  style={{ backgroundColor: INK.yellow }}
                >
                  {n === 0 ? "Start" : "End"}
                </span>
              </span>
            ))}
          </span>
          <span
            className={buttonClass(
              "sm",
              "absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#FFD400] group-hover:-translate-y-0.5",
            )}
          >
            <Play className="h-4 w-4" strokeWidth={3} />
            Play in 3D
          </span>
        </button>
      )}
      {note && <p className={`${open ? "mt-3" : "mt-4"} text-[11px] italic leading-relaxed text-black/60`}>{note}</p>}
    </div>
  )
}
