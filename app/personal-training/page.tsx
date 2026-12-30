"use client"

import React from "react"
import Image from "next/image"
import { SiteFooter } from "@/components/site-footer"
import {
  Burst,
  Caption,
  INK,
  PageTitle,
  Panel,
  RED_TEXT,
  SectionTitle,
  SiteHeader,
  Sticker,
  buttonClass,
  display,
  halftone,
  ink,
  lettering,
  tilts,
} from "@/components/comic"
import { Reveal } from "@/components/comic-motion"
import { AlertTriangle, Check, ChevronRight, Dumbbell, Footprints, Heart, Moon, NotebookPen, Play, RotateCcw, Target, Utensils } from "lucide-react"
import { ExerciseDemo } from "./exercise-demo"
import { dayKeys, dayPrograms, type DayKey, type DayProgram, type Exercise } from "./program"

/** Shared targets for every Zone 2 session — effort-based, not a fixed treadmill prescription. */
const zone2Settings = [
  { label: "Intensity", value: "Conversational" },
  { label: "Effort", value: "~3–4 / 10" },
  { label: "Options", value: "Incline walk, elliptical or bike" },
]

const progressionExample = [
  { session: "1", load: "Same load", reps: "8, 7, 6" },
  { session: "2", load: "Same load", reps: "8, 8, 7" },
  { session: "3", load: "Same load", reps: "8, 8, 8" },
  { session: "4", load: "Small increase", reps: "7, 6, 6", bump: true },
]

const fatigueRules = [
  { when: "Friday and Saturday", then: "Keep the workload coordinated with your trainer across both days." },
  { when: "Performance declining over several sessions", then: "Review sleep, calorie intake and accumulated fatigue before changing the program." },
  { when: "Soreness or fatigue persisting", then: "Reduce accessory volume before cutting the main exercises." },
  { when: "Weight loss stalls", then: "Check dietary adherence and the 2–3 week trend first. If it has really stalled, add about 2,000 daily steps before cutting food further. Don't add lifting volume to burn calories." },
  { when: "Technique deteriorating or pain", then: "Stop the set. Modify the movement rather than forcing the planned load." },
  { when: "Legs flat on Saturday", then: "Shorten or skip Thursday's walk first. It's there for heart health and fat loss, not leg growth." },
  { when: "Elbows or shoulders aching", then: "Drop Tuesday's arms & delts block first. Keep the lifting-day sets and the main lifts." },
  { when: "After each 4-week block", then: "Take a light week: same weights, half the sets, 3–4 reps in reserve. Take one sooner if reps drop two sessions in a row. A week like this costs no muscle." },
  { when: "Before a blood test", then: "Book it for the end of a light week, skip lifting for the 2 days before, and arrive well hydrated. Tell your doctor if you take creatine — hard training raises some liver and muscle markers, and creatine raises creatinine." },
  { when: "Every night", then: "7–9 hours asleep, so about 8 in bed, on a consistent schedule. Dieting on short sleep loses more muscle and less fat." },
]

/** The research behind the program's main choices — every link is the paper's PubMed or full-text page. */
const evidence = [
  { change: "More sets, more growth", finding: "Growth keeps rising with weekly sets, with diminishing returns. About 10 sets per muscle a week is the ACSM's floor, not a ceiling.", sources: [{ label: "Pelland 2026", href: "https://pubmed.ncbi.nlm.nih.gov/41343037/" }, { label: "ACSM 2026", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/" }] },
  { change: "Overhead triceps, 4 days a week", finding: "Overhead extensions grew the triceps about 40% more than the same exercise with the arm at your side (MRI).", sources: [{ label: "Maeo 2023", href: "https://pubmed.ncbi.nlm.nih.gov/35819335/" }] },
  { change: "Incline at about 30°", finding: "Upper-chest activity peaks near 30°; past 45° the front delts take over. Incline pressing grew the upper chest more than flat.", sources: [{ label: "Rodríguez-Ridao 2020", href: "https://pubmed.ncbi.nlm.nih.gov/33049982/" }, { label: "Chaves 2020", href: "https://pubmed.ncbi.nlm.nih.gov/32922646/" }] },
  { change: "Seated leg curls", finding: "Seated curls grew the hamstrings 14% versus 9% for lying curls (MRI).", sources: [{ label: "Maeo 2021", href: "https://pubmed.ncbi.nlm.nih.gov/33009197/" }] },
  { change: "Leg extensions, seat reclined", finding: "The leg press barely grew the rectus femoris (+1%) while leg extensions grew it 13%. Reclining the seat grew it more.", sources: [{ label: "Kinoshita 2026", href: "https://pubmed.ncbi.nlm.nih.gov/41630124/" }, { label: "Larsen 2025", href: "https://pubmed.ncbi.nlm.nih.gov/39699974/" }] },
  { change: "Calves three times a week, knees straight", finding: "Straight-knee raises grew the calves about 10% versus 1% seated, and 12 sets a week beat 6.", sources: [{ label: "Kinoshita 2023", href: "https://pubmed.ncbi.nlm.nih.gov/38156065/" }, { label: "Kassiano 2024", href: "https://pubmed.ncbi.nlm.nih.gov/38684187/" }] },
  { change: "At least 90 s rest on isolation", finding: "Resting longer than 60 s grew slightly more muscle, with no clear gain past 90 s.", sources: [{ label: "Singer 2024", href: "https://pubmed.ncbi.nlm.nih.gov/39205815/" }] },
  { change: "Last isolation set to failure", finding: "Growth rises as sets end closer to failure, and lifters underestimate the reps they have left by about one.", sources: [{ label: "Robinson 2024", href: "https://pubmed.ncbi.nlm.nih.gov/38970765/" }, { label: "Halperin 2022", href: "https://pubmed.ncbi.nlm.nih.gov/34542869/" }] },
  { change: "Easy incline walk, twice a week", finding: "Adding cardio to lifting didn't reduce muscle growth overall. Interference showed up mainly with frequent, long or running-based cardio. Walking wasn't tested directly, but a short, easy walk is lower-impact than anything that was.", sources: [{ label: "Schumann 2022", href: "https://pubmed.ncbi.nlm.nih.gov/34757594/" }, { label: "Wilson 2012", href: "https://pubmed.ncbi.nlm.nih.gov/22002517/" }] },
  { change: "A light week every 4 weeks", finding: "A week off in the middle of a 9-week program didn't cost any muscle.", sources: [{ label: "Coleman 2024", href: "https://pubmed.ncbi.nlm.nih.gov/38274324/" }] },
  { change: "Pace matched to body fat", finding: "Lose 0.5–1% of body weight a week. Lean athletes losing 0.7% a week kept building lean mass while about 1% didn't, so the leaner you get, the slower to go.", sources: [{ label: "Helms 2014", href: "https://pubmed.ncbi.nlm.nih.gov/24864135/" }, { label: "Garthe 2011", href: "https://pubmed.ncbi.nlm.nih.gov/21558571/" }, { label: "Murphy & Koehler 2022", href: "https://pubmed.ncbi.nlm.nih.gov/34623696/" }] },
  { change: "High protein while cutting", finding: "Gains level off near 1.6 g per kg at maintenance, but a deficit raises the need. In a 40% deficit with hard training, 2.4 g per kg built 1.2 kg of lean mass versus 0.1 kg on 1.2 g per kg.", sources: [{ label: "Morton 2018", href: "https://pubmed.ncbi.nlm.nih.gov/28698222/" }, { label: "Longland 2016", href: "https://pubmed.ncbi.nlm.nih.gov/26817506/" }] },
  { change: "Creatine", finding: "Adds about 1 kg of lean mass on average alongside training, partly water.", sources: [{ label: "Delpino 2022", href: "https://pubmed.ncbi.nlm.nih.gov/35986981/" }] },
  { change: "7–9 hours of sleep", finding: "The same diet on 5.5 hours of sleep lost more muscle and less fat than on 8.5 hours.", sources: [{ label: "Nedeltcheva 2010", href: "https://pubmed.ncbi.nlm.nih.gov/20921542/" }] },
]

const weeklyReview = [
  "Average weekly body weight",
  "Waist circumference",
  "Working weights and repetitions",
  "Sleep quality and recovery",
  "Completion of planned sessions",
]

const intensityRules = [
  { label: "Compound exercises", value: "RIR 1–2" },
  { label: "Isolation exercises", value: "RIR 0–2" },
  { label: "Forced reps", value: "Avoid" },
  { label: "Training to failure", value: "Last isolation set only" },
]

/**
 * Direct working sets, counted from the day programs above.
 * `indirect` is listed separately and never counted as a direct session.
 */
const weeklyVolume = [
  { muscle: "Upper Chest", direct: 11, days: "Mon · Wed · Thu", bar: 11, hero: true },
  { muscle: "Lats", direct: 10, days: "Mon · Fri", bar: 10, hero: true },
  { muscle: "Lateral Delts", direct: 15, days: "Mon – Fri", bar: 15, hero: true },
  { muscle: "Mid Chest", direct: 2, days: "Mon", bar: 2 },
  { muscle: "Upper Back", direct: 6, days: "Wed · Fri", bar: 6, indirect: "plus every pulldown" },
  { muscle: "Rear Delts", direct: 4, days: "Wed · Fri", bar: 4 },
  { muscle: "Front Delts", direct: 0, days: "—", bar: 0, indirect: "all 7 incline press sets" },
  { muscle: "Biceps", direct: 15, days: "Mon – Fri", bar: 15, hero: true, indirect: "plus all the pulling" },
  { muscle: "Triceps", direct: 15, days: "Mon – Fri", bar: 15, hero: true, indirect: "plus all the pressing" },
  { muscle: "Quadriceps", direct: 10, days: "Mon · Sat", bar: 10 },
  { muscle: "Hamstrings", direct: 10, days: "Mon · Wed · Sat", bar: 10 },
  { muscle: "Calves", direct: 9, days: "Tue · Thu · Sat", bar: 9 },
  { muscle: "Glutes", direct: 0, days: "—", bar: 0, indirect: "the high-foot leg press on Saturday" },
]

/** The fullest row fills its bar. */
const maxVolumeBar = Math.max(...weeklyVolume.map((v) => v.bar))

const nutrition = [
  { label: "Calories", value: "Deficit of ~500–750 kcal/day for now, smaller as you get leaner — adjusted on the 2–3 week trend" },
  { label: "Pace", value: "0.7–1% body weight per week for now (~0.65–0.9 kg)" },
  { label: "Protein", value: "200–240 g/day (2.2–2.6 g per kg), ~50–60 g × 4 meals" },
  { label: "Fat", value: "20–30% of calories" },
  { label: "Carbohydrates", value: "The rest, with a carb + protein meal 1–3 h before training" },
  { label: "Creatine", value: "3–5 g monohydrate, every day" },
  { label: "Water", value: "Enough to keep urine pale, more on training days" },
  { label: "Steps", value: "A steady daily floor, ~8–10k" },
]

const weekOverview = [
  { label: "Mon", tag: "Chest", color: INK.green },
  { label: "Tue", tag: "Arms", color: INK.purple },
  { label: "Wed", tag: "Upper", color: INK.green },
  { label: "Thu", tag: "Upper", color: INK.green },
  { label: "Fri", tag: "Back", color: INK.yellow },
  { label: "Sat", tag: "Legs", color: INK.yellow },
  { label: "Sun", tag: "Rest", color: INK.purple },
]

/** Working sets per lifting day, for the volume section summary. */
const weeklyWorkingSets = dayKeys.reduce(
  (total, day) => total + dayPrograms[day].work.reduce((a, e) => a + e.sets, 0),
  0
)

// ─── Progress persistence ────────────────────────────────────────────────────

type Progress = Record<DayKey, boolean[][]>

const STORAGE_KEY = "pt-progress-v8"

/** Warm-up drills occupy the first slots of each day's progress array. */
function allExercises(day: DayKey): readonly Exercise[] {
  return [...dayPrograms[day].warmup, ...dayPrograms[day].work]
}

function blankProgress(): Progress {
  return Object.fromEntries(
    dayKeys.map((day) => [day, allExercises(day).map((e) => Array(e.sets).fill(false))])
  ) as Progress
}

// Reshape whatever was saved into the current program shape, dropping stale data.
function parseProgress(raw: string | null): Progress {
  const base = blankProgress()
  if (!raw) return base
  try {
    const saved = JSON.parse(raw)
      ; (Object.keys(base) as DayKey[]).forEach((day) => {
        const savedDay = saved?.[day]
        if (Array.isArray(savedDay) && savedDay.length === base[day].length) {
          base[day] = base[day].map((arr, i) =>
            Array.isArray(savedDay[i]) && savedDay[i].length === arr.length
              ? savedDay[i].map(Boolean)
              : arr
          )
        }
      })
  } catch {
    /* ignore corrupt storage */
  }
  return base
}

// ── localStorage-backed store (read via useSyncExternalStore, so it's
//    hydration-safe and doesn't need a setState-in-effect on load) ──
const serverSnapshot: Progress = blankProgress()
let cache: Progress | null = null
let cacheRaw: string | null = null
const listeners = new Set<() => void>()

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function getSnapshot(): Progress {
  const raw = readRaw()
  if (cache && raw === cacheRaw) return cache // stable reference while unchanged
  cacheRaw = raw
  cache = parseProgress(raw)
  return cache
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null // force re-parse from the other tab's write
      onChange()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener("storage", onStorage)
  }
}

function writeProgress(next: Progress) {
  cache = next
  try {
    cacheRaw = JSON.stringify(next)
    localStorage.setItem(STORAGE_KEY, cacheRaw)
  } catch {
    /* storage full or unavailable — keep the in-memory value */
  }
  listeners.forEach((l) => l())
}

// ─── View preference ────────────────────────────────────────────────────────
// "text" is the default: the whole week as plain lines. "full" adds photos,
// videos, cues and the reference sections.

type View = "text" | "full"

const VIEW_KEY = "pt-view"
const viewListeners = new Set<() => void>()

function getView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === "full" ? "full" : "text"
  } catch {
    return "text"
  }
}

function subscribeView(onChange: () => void): () => void {
  viewListeners.add(onChange)
  const onStorage = (e: StorageEvent) => {
    if (e.key === VIEW_KEY) onChange()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    viewListeners.delete(onChange)
    window.removeEventListener("storage", onStorage)
  }
}

function setView(next: View) {
  try {
    localStorage.setItem(VIEW_KEY, next)
  } catch {
    /* storage unavailable — the toggle still works for this render */
  }
  viewListeners.forEach((l) => l())
}

// ─── Components ──────────────────────────────────────────────────────────────

/** Day inks read white only on purple; every other one takes black lettering. */
const onInk = (color: string) => (color === INK.purple ? "text-white" : "text-black")

const stripes = (color: string, light: string) => `repeating-linear-gradient(45deg, ${color} 0 10px, ${light} 10px 20px)`

const eyebrowLabel = "text-[10px] font-bold uppercase tracking-wider text-black/60"

/** Rubber-stamped onto a finished day or exercise. */
function DoneStamp({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 -rotate-6 border-[2.5px] bg-white px-1.5 py-0.5 ${display} text-sm leading-none animate-in fade-in zoom-in-150 duration-200 motion-reduce:animate-none ${className}`}
      style={{ color: RED_TEXT, borderColor: RED_TEXT, outline: `1.5px solid ${RED_TEXT}`, outlineOffset: "2px" }}
    >
      Done!
    </span>
  )
}

/** Slams in, then puffs away, next to the set that finished the day. Skipped for reduced motion. */
function DoneBurst({ className = "" }: { className?: string }) {
  return <Burst text="DONE!" className={`pointer-events-none absolute z-20 w-20 animate-comic-pop motion-reduce:hidden ${className}`} />
}

/**
 * Wraps a day's toggle so the tap that checks its last working set is remembered, and the
 * exercise it landed on can pop a "DONE!" burst. Warm-up drills never count.
 */
function useDonePop(sets: boolean[][], offset: number, onToggle: (exerciseIndex: number, setIndex: number) => void) {
  const [pop, setPop] = React.useState<{ n: number; ex: number } | null>(null)
  const toggle = (exerciseIndex: number, setIndex: number) => {
    const finishing =
      exerciseIndex >= offset &&
      !sets[exerciseIndex][setIndex] &&
      sets.slice(offset).every((s, i) => s.every((v, j) => v || (offset + i === exerciseIndex && j === setIndex)))
    if (finishing) setPop((p) => ({ n: (p?.n ?? 0) + 1, ex: exerciseIndex }))
    onToggle(exerciseIndex, setIndex)
  }
  return { pop, toggle }
}

/** A set to tick off: an inked box that presses flat and gets a check stamped into it. */
function SetBox({ n, done, label, onClick, big = false }: { n: number; done: boolean; label: string; onClick: () => void; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`grid select-none place-items-center ${ink} ${display} leading-none text-black transition-[transform,box-shadow] duration-100 motion-reduce:transition-none ${
        big ? "h-11 flex-1 text-2xl" : "h-9 w-9 shrink-0 text-xl"
      } ${
        done
          ? "translate-x-[3px] translate-y-[3px] shadow-none"
          : "bg-white shadow-[3px_3px_0_0_#000] hover:bg-[#FFF4DC] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
      }`}
      style={done ? { backgroundColor: INK.green, ...halftone("rgba(0,0,0,0.2)", 5) } : undefined}
    >
      {done ? (
        <Check
          className={`${big ? "h-7 w-7" : "h-6 w-6"} -rotate-6 animate-in fade-in zoom-in-150 spin-in-12 duration-200 motion-reduce:animate-none`}
          strokeWidth={4}
        />
      ) : (
        n
      )}
    </button>
  )
}

function SafetyNote({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-start gap-2 border-2 border-black px-3 py-2 shadow-[2px_2px_0_0_#000] ${className}`} style={{ backgroundColor: INK.yellow }}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
      <p className="text-[13px] leading-snug text-black">{children}</p>
    </div>
  )
}

/** Easy cardio after the lifting — cyan, so it never reads as a warning. */
function CardioNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 border-2 border-black px-3 py-2 shadow-[2px_2px_0_0_#000]" style={{ backgroundColor: INK.cyan }}>
      <Footprints className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
      <p className="text-[13px] leading-snug text-black">
        <b>After the lifting:</b> {children}
      </p>
    </div>
  )
}

function DetailBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className={`mb-0.5 ${eyebrowLabel}`}>{label}</div>
      <p className="text-[13px] leading-relaxed text-black">{children}</p>
    </div>
  )
}

/** Day name in a narration box, then the session lettered in the day's ink. */
/** Clears one day's ticks. Every day with sets has one; it stays greyed out until something is ticked. */
function ResetButton({
  dayName,
  enabled,
  onReset,
  small = false,
}: {
  dayName: string
  enabled: boolean
  onReset: () => void
  /** The tighter size used in the text view's day headers. */
  small?: boolean
}) {
  const disabled = "disabled:pointer-events-none disabled:opacity-40"
  return (
    <button
      type="button"
      onClick={onReset}
      disabled={!enabled}
      aria-label={`Reset ${dayName}`}
      className={
        small
          ? `inline-flex items-center gap-1 border-2 border-black bg-white px-2 py-0.5 ${display} text-lg leading-tight text-black shadow-[2px_2px_0_0_#000] transition-[transform,box-shadow] duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none motion-reduce:transition-none ${disabled}`
          : buttonClass("sm", `shrink-0 ${disabled}`)
      }
    >
      <RotateCcw className={small ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={3} />
      Reset
    </button>
  )
}

function DayHeading({ program, children }: { program: DayProgram; children?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0 space-y-2.5">
        <Caption color={program.color} className={`-rotate-2 ${onInk(program.color)}`}>
          {program.eyebrow}
        </Caption>
        <h2 className={`${display} text-3xl leading-[1.05] md:text-4xl`} style={{ ...lettering(2, 3), color: program.color }}>
          {program.title}
        </h2>
      </div>
      {children}
    </div>
  )
}

function ExerciseRow({
  ex,
  completedSets,
  onToggleSet,
  compact = false,
  celebrate,
}: {
  ex: Exercise
  completedSets: boolean[]
  onToggleSet: (setIndex: number) => void
  /** Warm-up drills render tighter: smaller photos, no "muscles worked" chips. */
  compact?: boolean
  /** Key of the "DONE!" burst to pop on this exercise, when it was the one that finished the day. */
  celebrate?: number
}) {
  const doneCount = completedSets.filter(Boolean).length
  const allDone = doneCount === ex.sets && ex.sets > 0

  return (
    <div className={compact ? "px-3 py-4" : "p-4"}>
      {/* Demo: 3D where there is one, else start & end photos */}
      {ex.clip && <ExerciseDemo id={ex.clip} name={ex.name} note={ex.demoNote} compact={compact} />}
      {!ex.clip && ex.img && (
        <div className={`mb-4 grid grid-cols-2 gap-3 ${compact ? "max-w-xs" : ""}`}>
          {[0, 1].map((n) => (
            <div key={n} className={`relative aspect-[3/2] overflow-hidden bg-white ${ink} ${n === 0 ? "-rotate-1" : "rotate-1"}`}>
              <Image
                src={`/exercises/${ex.img}/${n}.jpg`}
                alt={`${ex.name} — ${n === 0 ? "start" : "end"} position`}
                fill
                sizes="(max-width: 640px) 45vw, 320px"
                className="object-cover"
                loading="eager"
              />
              <span
                className="absolute bottom-1 left-1 border-2 border-black px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wider text-black"
                style={{ backgroundColor: INK.yellow }}
              >
                {n === 0 ? "Start" : "End"}
              </span>
            </div>
          ))}
          {ex.demoNote && <p className="col-span-2 text-[11px] italic leading-relaxed text-black/60">{ex.demoNote}</p>}
        </div>
      )}

      {/* Header: name + weight */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <h3 className={`${display} ${compact ? "text-xl" : "text-2xl"} leading-none text-black`}>{ex.name}</h3>
            {ex.target && <Sticker color={INK.green}>{ex.target}</Sticker>}
            {allDone && <DoneStamp className="ml-1" />}
          </div>
          <p className="mt-2 text-[13px] font-bold leading-relaxed text-black">
            {ex.sets} {ex.sets === 1 ? "set" : "sets"} × {ex.reps}
            {ex.intensity && (
              <Sticker color={INK.yellow} className="mx-2 align-middle text-[10px] uppercase tracking-wide">
                {ex.intensity}
              </Sticker>
            )}
            <span className="whitespace-nowrap font-normal text-black/60"> · rest {ex.rest}</span>
          </p>
        </div>
        {ex.weight && (
          <span
            className={`max-w-[45%] shrink-0 rotate-2 border-2 border-black px-2 py-1 text-right ${display} text-xl leading-none tabular-nums text-black shadow-[2px_2px_0_0_#000]`}
            style={{ backgroundColor: INK.yellow }}
          >
            {ex.weight}
          </span>
        )}
      </div>

      {/* Set tracking */}
      <div className="relative mt-3.5 flex gap-2.5">
        {Array.from({ length: ex.sets }).map((_, i) => {
          const active = completedSets[i]
          return <SetBox key={i} big n={i + 1} done={active} label={`Set ${i + 1}${active ? " done" : ""}`} onClick={() => onToggleSet(i)} />
        })}
        {celebrate !== undefined && <DoneBurst key={celebrate} className="-top-9 right-0" />}
      </div>

      {/* Fatigue caveat */}
      {ex.note && (
        <p className="mt-3.5 border-2 border-black px-3 py-2 text-[13px] leading-snug text-black shadow-[2px_2px_0_0_#000]" style={{ backgroundColor: INK.yellow }}>
          {ex.note}
        </p>
      )}

      {/* Muscles worked */}
      {ex.target && !compact && (
        <div className="mt-4">
          <div className={`mb-1.5 ${eyebrowLabel}`}>Muscles worked</div>
          <div className="flex flex-wrap gap-2">
            <Sticker color={INK.green}>{ex.target}</Sticker>
            {ex.secondaryMuscles?.map((m) => (
              <Sticker key={m}>{m}</Sticker>
            ))}
          </div>
        </div>
      )}

      {/* How to — always visible */}
      <div className="mt-4 space-y-3 border-2 border-black p-3" style={{ backgroundColor: INK.paper }}>
        <DetailBlock label="Machine">
          {ex.machine}
          {ex.altMachine && <span className="text-black/60"> · alt: {ex.altMachine}</span>}
        </DetailBlock>
        <DetailBlock label="Setup">{ex.setup}</DetailBlock>
        <DetailBlock label="Tempo">{ex.tempo}</DetailBlock>
        <div>
          <div className={`mb-1.5 ${eyebrowLabel}`}>Tips</div>
          <ul className="space-y-1.5">
            {ex.cues.map((cue, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] leading-relaxed text-black">
                <span className="mt-[7px] h-2 w-2 shrink-0 rotate-45 border border-black" style={{ backgroundColor: INK.green }} />
                <span>{cue}</span>
              </li>
            ))}
          </ul>
        </div>
        {ex.video && (
          <a
            href={ex.video}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("sm", "bg-[#FF3B30] text-white")}
            style={lettering(1.5, 2)}
          >
            <Play className="h-4 w-4" strokeWidth={3} />
            Watch demo video
          </a>
        )}
      </div>
    </div>
  )
}

function DaySection({
  program,
  sets,
  onToggle,
  onReset,
}: {
  program: DayProgram
  sets: boolean[][]
  onToggle: (exerciseIndex: number, setIndex: number) => void
  onReset: () => void
}) {
  const { warmup, work } = program
  const offset = warmup.length

  // The progress bar tracks working sets only — warm-up drills shouldn't pad the number.
  const workSets = sets.slice(offset)
  const total = workSets.reduce((a, s) => a + s.length, 0)
  const done = workSets.reduce((a, s) => a + s.filter(Boolean).length, 0)
  const pct = total ? Math.round((done / total) * 100) : 0
  const warmupDone = sets.slice(0, offset).every((s) => s.every(Boolean))
  const complete = total > 0 && done === total
  const { pop, toggle } = useDonePop(sets, offset, onToggle)

  return (
    <section className="space-y-5">
      <DayHeading program={program}>
        <ResetButton dayName={program.eyebrow.split(" · ")[0]} enabled={sets.some((s) => s.some(Boolean))} onReset={onReset} />
      </DayHeading>

      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className={`h-5 flex-1 overflow-hidden bg-white ${ink} shadow-[3px_3px_0_0_#000]`}>
          <div
            className={`h-full transition-[width] duration-300 motion-reduce:transition-none ${pct > 0 && pct < 100 ? "border-r-[3px] border-black" : ""}`}
            style={{ width: `${pct}%`, background: stripes(INK.green, "#8DF0BE") }}
          />
        </div>
        <span className="shrink-0 text-xs font-bold tabular-nums text-black">
          {done}/{total} working sets
        </span>
        {complete && <DoneStamp />}
      </div>

      {program.recovery && <p className={sectionIntro}>{program.recovery.note}</p>}
      {program.safety && <SafetyNote>{program.safety}</SafetyNote>}
      {program.cardio && <CardioNote>{program.cardio}</CardioNote>}

      {/* Warm-up — collapsed into one block */}
      {offset > 0 && (
        <details className={`group bg-white ${ink} shadow-[3px_3px_0_0_#000]`}>
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-black [&::-webkit-details-marker]:hidden">
            <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none" strokeWidth={3} />
            <span className={`${display} shrink-0 text-xl leading-none`}>{program.warmupLabel ?? "Warm-up"}</span>
            <span className="hidden min-w-0 text-xs text-black/60 sm:inline">· {warmup.map((e) => e.name.replace(/\s*\(.*\)$/, "")).join(" · ")}</span>
            {warmupDone && (
              <Sticker color={INK.green} className="ml-auto shrink-0">
                done
              </Sticker>
            )}
          </summary>
          <div className="divide-y-2 divide-dashed divide-black/30 border-t-[3px] border-black">
            {warmup.map((ex, i) => (
              <ExerciseRow key={ex.name + i} ex={ex} compact completedSets={sets[i]} onToggleSet={(setIndex) => toggle(i, setIndex)} />
            ))}
            {program.rampUp && <p className="px-3 py-3 text-[13px] leading-relaxed text-black/70">{program.rampUp}</p>}
          </div>
        </details>
      )}

      <div className="space-y-6">
        {work.map((ex, i) => (
          <Panel key={ex.name + i}>
            <ExerciseRow
              ex={ex}
              completedSets={sets[offset + i]}
              onToggleSet={(setIndex) => toggle(offset + i, setIndex)}
              celebrate={complete && pop?.ex === offset + i ? pop.n : undefined}
            />
          </Panel>
        ))}
      </div>
    </section>
  )
}

function RecoveryDay({ program }: { program: DayProgram }) {
  const rec = program.recovery
  const isZone2 = Boolean(rec?.duration)

  return (
    <section className="space-y-5">
      <DayHeading program={program} />
      <Panel className="p-4">
        <div className="flex items-start gap-3">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center ${ink} shadow-[2px_2px_0_0_#000]`}
            style={{ backgroundColor: isZone2 ? INK.cyan : INK.purple }}
          >
            {isZone2 ? <Heart className="h-5 w-5" fill={INK.red} strokeWidth={2.5} /> : <Moon className="h-5 w-5 text-white" strokeWidth={2.5} />}
          </span>
          <div>
            {isZone2 && <p className={`${display} text-2xl leading-none text-black`}>Zone 2 · {rec?.duration}</p>}
            <p className={`text-sm leading-relaxed text-black ${isZone2 ? "mt-1.5" : ""}`}>{rec?.note}</p>
          </div>
        </div>

        {program.safety && <SafetyNote className="mt-3">{program.safety}</SafetyNote>}

        {isZone2 && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[...zone2Settings, { label: "Duration", value: rec!.duration! }].map(({ label, value }) => (
              <div
                key={label}
                className="border-2 border-black p-2.5 shadow-[2px_2px_0_0_#000]"
                style={{ backgroundColor: INK.cyan, ...halftone("rgba(0,0,0,0.12)", 6) }}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-black/70">{label}</div>
                <div className="mt-0.5 text-[13px] font-bold tabular-nums text-black">{value}</div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </section>
  )
}

/** The gym view: one inked panel per day, every set a box to stamp. */
function TextDay({
  program,
  sets,
  onToggle,
  onReset,
}: {
  program: DayProgram
  sets: boolean[][]
  onToggle: (exerciseIndex: number, setIndex: number) => void
  onReset: () => void
}) {
  const { warmup, work, recovery } = program
  const offset = warmup.length
  const workSets = sets.slice(offset)
  const total = workSets.reduce((a, s) => a + s.length, 0)
  const done = workSets.reduce((a, s) => a + s.filter(Boolean).length, 0)
  const dayName = program.eyebrow.split(" · ")[0]
  const isTrainer = program.eyebrow.includes("Trainer")
  const complete = total > 0 && done === total
  const light = program.color === INK.purple
  const { pop, toggle } = useDonePop(sets, offset, onToggle)

  return (
    <section>
    <Panel>
      <div
        className={`flex items-center justify-between gap-3 border-b-[3px] border-black px-3 py-2 ${onInk(program.color)}`}
        style={{ backgroundColor: program.color, ...halftone("rgba(0,0,0,0.12)", 6) }}
      >
        <h2 className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[26px] leading-none" style={light ? lettering(1.5, 2) : undefined}>
              {dayName}
            </span>
            {isTrainer && (
              <Sticker color="#000" className="rotate-3 text-[13px] leading-none text-white">
                trainer
              </Sticker>
            )}
          </span>
          <span className="sr-only"> — </span>
          <span className="mt-1 block font-sans text-[13px] font-bold leading-snug tracking-normal">{program.title}</span>
        </h2>
        {total > 0 && (
          <div className="flex shrink-0 items-center gap-2">
            {complete && <DoneStamp />}
            <span
              className={`border-2 border-black px-2 py-0.5 ${display} text-lg leading-tight tabular-nums text-black`}
              style={{ backgroundColor: complete ? INK.green : "#fff" }}
            >
              {done}/{total}
              <span className="sr-only"> sets done</span>
            </span>
            <ResetButton small dayName={dayName} enabled={sets.some((s) => s.some(Boolean))} onReset={onReset} />
          </div>
        )}
      </div>

      <div className="divide-y-2 divide-dashed divide-black/30">
        {(recovery || program.safety || program.cardio || warmup.length > 0) && (
          <div className="space-y-2 px-3 py-2.5">
            {recovery && <p className="text-sm font-bold leading-snug text-black">{recovery.short}</p>}
            {program.safety && <SafetyNote>{program.safety}</SafetyNote>}
            {program.cardio && <CardioNote>{program.cardio}</CardioNote>}
            {warmup.length > 0 && (
              <p className="text-[12px] leading-relaxed text-black/70">
                <b className="text-black">Warm-up</b> · {warmup.map((e) => e.name.replace(/\s*\(.*\)$/, "")).join(" · ")}
                {program.rampUp && <span className="block">{program.rampUp}</span>}
              </p>
            )}
          </div>
        )}

        {work.map((ex, i) => {
          const completed = sets[offset + i]
          const allDone = completed.every(Boolean)
          return (
            <div key={ex.name + i} className="px-3 py-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <span
                  className={`text-[15px] font-bold leading-snug ${allDone ? "text-black/60 line-through decoration-[3px]" : "text-black"}`}
                  style={allDone ? { textDecorationColor: RED_TEXT } : undefined}
                >
                  {ex.name}
                </span>
                <span className={`${display} shrink-0 text-lg leading-none tabular-nums text-black`}>
                  {ex.sets} × {ex.reps}
                </span>
              </div>
              <div className="relative mt-2 flex items-center justify-between gap-3">
                <div className="flex gap-2">
                  {completed.map((active, j) => (
                    <SetBox
                      key={j}
                      n={j + 1}
                      done={active}
                      label={`${ex.name} set ${j + 1}${active ? " done" : ""}`}
                      onClick={() => toggle(offset + i, j)}
                    />
                  ))}
                </div>
                {ex.weight && (
                  <Sticker color={INK.yellow} className="min-w-0 text-right text-[13px] tabular-nums">
                    {ex.weight}
                  </Sticker>
                )}
                {complete && pop?.ex === offset + i && <DoneBurst key={pop.n} className="-top-6 right-2" />}
              </div>
              {ex.note && <SafetyNote className="mt-2.5">{ex.note}</SafetyNote>}
            </div>
          )
        })}
      </div>
    </Panel>
    </section>
  )
}

function TextWeek({
  progress,
  onToggle,
  onReset,
}: {
  progress: Progress
  onToggle: (day: DayKey, exerciseIndex: number, setIndex: number) => void
  onReset: (day: DayKey) => void
}) {
  return (
    <div className="space-y-7 animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none">
      {dayKeys.map((key) => (
        <TextDay
          key={key}
          program={dayPrograms[key]}
          sets={progress[key]}
          onToggle={(exIdx, setIdx) => onToggle(key, exIdx, setIdx)}
          onReset={() => onReset(key)}
        />
      ))}

      <Panel className="space-y-1.5 p-3 text-[13px] leading-relaxed">
        <p>RIR 1–2 on compounds · RIR 0–2 on isolation · controlled 2–3s eccentric.</p>
        <p>Double progression: top of the rep range on every set, then the smallest jump in weight.</p>
        <p>
          <span className="box-decoration-clone px-1 font-bold" style={{ backgroundColor: INK.yellow }}>
            Bad sleep? Keep the weight, hit good reps, move on.
          </span>
        </p>
      </Panel>
    </div>
  )
}

function ViewToggle({ view }: { view: View }) {
  return (
    <div role="radiogroup" aria-label="View" className="inline-grid grid-cols-2 gap-2.5">
      {(["text", "full"] as View[]).map((v) => {
        const on = view === v
        return (
          <button
            key={v}
            role="radio"
            aria-checked={on}
            onClick={() => setView(v)}
            className={`min-w-[5.5rem] ${ink} px-3 py-1 ${display} text-xl capitalize leading-tight text-black transition-[transform,box-shadow,background-color] duration-150 motion-reduce:transition-none ${
              on ? "translate-x-[3px] translate-y-[3px] bg-[#FFD400] shadow-[2px_2px_0_0_#000]" : "bg-white shadow-[3px_3px_0_0_#000] hover:-translate-y-0.5"
            }`}
          >
            {v}
          </button>
        )
      })}
    </div>
  )
}

const filterButton = (on: boolean) =>
  `flex min-w-0 flex-col items-center justify-center gap-1 ${ink} px-1 py-1.5 text-black transition-[transform,box-shadow,background-color] duration-150 motion-reduce:transition-none ${
    on ? "translate-x-[3px] translate-y-[3px] shadow-[2px_2px_0_0_#000]" : "bg-white shadow-[3px_3px_0_0_#000] hover:-translate-y-0.5"
  }`

const sectionIntro = "text-sm leading-relaxed text-black"
const footnote = "text-[13px] leading-relaxed text-black/70"

// ─── Page ────────────────────────────────────────────────────────────────────

export default function PersonalTrainingPage() {
  const progress = React.useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot)
  const view = React.useSyncExternalStore(subscribeView, getView, (): View => "text")
  const [activeDay, setActiveDay] = React.useState<number | null>(null) // null = show all

  const toggleSet = (day: DayKey, exerciseIndex: number, setIndex: number) => {
    writeProgress({
      ...progress,
      [day]: progress[day].map((arr, i) =>
        i === exerciseIndex ? arr.map((v, j) => (j === setIndex ? !v : v)) : arr
      ),
    })
  }

  const resetDay = (day: DayKey) => {
    writeProgress({
      ...progress,
      [day]: progress[day].map((arr) => arr.map(() => false)),
    })
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <SiteHeader
        className="max-w-2xl"
        links={[
          { href: "/personal-training/progress", label: "Log", icon: NotebookPen },
          { href: "/diet", label: "Diet Plan", icon: Utensils },
        ]}
      />

      <main className="container mx-auto max-w-2xl flex-1 space-y-10 px-4 pb-24">
        {/* Heading */}
        <PageTitle
          compact
          className="pt-2"
          color={INK.red}
          kicker={
            <>
              <Dumbbell className="-mt-0.5 mr-1.5 inline h-3.5 w-3.5" strokeWidth={3} />
              Meanwhile, at the gym…
            </>
          }
          title="4-Day Hypertrophy Cut"
        >
          {view === "full" ? (
            <>
              <p className="max-w-xl text-base leading-relaxed text-black">
                {weeklyWorkingSets} working sets: 4 main lifting days plus short Tuesday and Thursday sessions, so arms and delts train Monday to Friday · Sunday is the full rest day · two easy incline walks (Tuesday, Thursday). Chest and back are trained
                three times a week, with Friday and Saturday fixed as the trainer-led anchors. Tap a set to check it off — progress is
                saved on this device.
              </p>
              {/* The program's motto, in a speech bubble. */}
              <blockquote className={`relative mt-5 rounded-[22px] bg-white px-4 py-3 text-sm font-bold italic leading-relaxed text-black ${ink} shadow-[4px_4px_0_0_#000]`}>
                <span aria-hidden className="absolute -top-[14px] left-10 h-6 w-6 rotate-45 border-l-[3px] border-t-[3px] border-black bg-white" />
                <span className="relative">
                  Train for hypertrophy first. Strength progression is valuable, but powerlifting performance is secondary and should not
                  compromise muscle growth or recovery.
                </span>
              </blockquote>
            </>
          ) : (
            <p className="text-sm font-bold leading-relaxed text-black">
              {weeklyWorkingSets}{" "}working sets · 4 lifting days + arms &amp; delts 5×/week · 2 incline walks · Fri &amp; Sat trainer
            </p>
          )}

          {/* View toggle */}
          <ViewToggle view={view} />
        </PageTitle>

        {view === "text" && <TextWeek progress={progress} onToggle={toggleSet} onReset={resetDay} />}

        {view === "full" && (
          <div className="space-y-12 animate-in fade-in zoom-in-95 duration-300 motion-reduce:animate-none">
            {/* Goal */}
            <Panel className="px-4 pb-4 pt-6">
              <Caption color={INK.green} className="absolute -top-4 left-3 -rotate-2">
                <Target className="-mt-0.5 mr-1.5 inline h-3.5 w-3.5" strokeWidth={3} />
                Goal
              </Caption>
              <p className={`${display} text-2xl leading-tight text-black`}>
                Hypertrophy first, fat loss alongside
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-black">
                Maximise muscle hypertrophy while reducing body fat and preserving strength through the deficit.
                Priority muscles: the upper chest; the lateral delts for shoulder width; the lats for back width; and, for a 4-week block,
                the arms — biceps, triceps and side delts get 3 sets five days a week. Upper back, legs and glutes are trained to keep
                development balanced.
              </p>
              <p className={`mt-2 ${footnote}`}>
                Friday and Saturday are trainer-led and fixed — the rest of the week is built around them, not the other way round.
                Strength is a secondary goal, not the organising principle: powerlifting-specific work is optional here and must not
                come at the cost of muscle growth or recovery. If competition numbers ever become the goal, that wants a dedicated
                strength block rather than sacrificing hypertrophy year-round.
              </p>
            </Panel>

            {/* Day filter */}
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
              <button
                onClick={() => setActiveDay(null)}
                aria-pressed={activeDay === null}
                className={filterButton(activeDay === null)}
                style={activeDay === null ? { backgroundColor: INK.yellow } : undefined}
              >
                <span className={`${display} text-lg leading-none`}>All</span>
              </button>
              {weekOverview.map((d, i) => {
                const on = activeDay === i
                const light = on && d.color === INK.purple
                return (
                  <button
                    key={d.label}
                    onClick={() => setActiveDay(activeDay === i ? null : i)}
                    aria-pressed={on}
                    className={filterButton(on)}
                    style={on ? { backgroundColor: d.color } : undefined}
                  >
                    <span className={`flex items-center gap-1 ${display} text-lg leading-none ${light ? "text-white" : ""}`} style={light ? lettering(1, 1.5) : undefined}>
                      {!on && <span aria-hidden className="h-2.5 w-2.5 border-2 border-black" style={{ backgroundColor: d.color }} />}
                      {d.label}
                    </span>
                    <span className={`text-[10px] font-bold leading-none ${light ? "text-white" : "text-black/60"}`}>{d.tag}</span>
                  </button>
                )
              })}
            </div>

            {/* Days */}
            {dayKeys.map((key, i) =>
              activeDay === null || activeDay === i ? (
                dayPrograms[key].work.length === 0 ? (
                  <RecoveryDay key={key} program={dayPrograms[key]} />
                ) : (
                  <DaySection
                    key={key}
                    program={dayPrograms[key]}
                    sets={progress[key]}
                    onToggle={(exIdx, setIdx) => toggleSet(key, exIdx, setIdx)}
                    onReset={() => resetDay(key)}
                  />
                )
              ) : null
            )}

            {/* Progression */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="Progressive Overload" color={INK.green} />
              </Reveal>
              <p className={sectionIntro}>
                Double progression, kept practical: add reps until you hit the top of the range on <em>all</em> sets, then take the smallest
                practical jump in weight and build it back up.
              </p>
              <Panel>
                <div className="border-b-[3px] border-black bg-black px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white">
                  Example · Low-Incline DB Press, 3 × 6–8
                </div>
                <div className="divide-y-2 divide-black">
                  {progressionExample.map((row) => (
                    <div
                      key={row.session}
                      className="flex items-center gap-3 px-3 py-2.5"
                      style={row.bump ? { backgroundColor: INK.green, ...halftone("rgba(0,0,0,0.12)", 6) } : undefined}
                    >
                      <span className={`grid h-7 w-7 shrink-0 place-items-center border-2 border-black bg-white ${display} text-base leading-none`}>
                        {row.session}
                      </span>
                      <span className={`flex-1 text-[13px] text-black ${row.bump ? "font-bold" : ""}`}>{row.load}</span>
                      <span className={`${display} shrink-0 text-right text-xl leading-none tabular-nums text-black`}>{row.reps}</span>
                    </div>
                  ))}
                </div>
              </Panel>
              <p className={footnote}>
                Illustrative numbers — actual progress depends on recovery, technique and the equipment available. On machines, compare
                performance on the <em>same</em> machine, since stack numbers differ between models.
              </p>
              <Panel color={INK.yellow} className="-rotate-[0.5deg] p-3 text-[13px] leading-relaxed">
                <strong className="font-bold">Bad sleep = don&rsquo;t force progression.</strong> If you slept five hours and the working
                weight feels terrible, you have nothing to prove. Keep the load and the target RIR, hit good reps, and move on.
                Consistency over months beats one heroic workout.
              </Panel>
            </section>

            {/* Intensity */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="Intensity & Tempo" color={INK.orange} />
              </Reveal>
              <p className={sectionIntro}>
                No mandatory 3-second eccentrics. Lower under control: anything from 1 to 3 seconds grows muscle the same, so never go
                so slowly that it costs you load. Use the full range and never cut off the stretched end of a rep: half reps in the
                stretched half grow as well as full reps, while half reps in the squeezed half grow less. Priority order: <em>full range of motion → stable technique → sufficient effort → progressive overload → recovery.</em>
              </p>
              <div className="grid grid-cols-2 gap-4">
                {intensityRules.map(({ label, value }, i) => (
                  <Reveal key={label} delay={(i % 2) * 70} className="h-full">
                    <div className={`h-full bg-white p-3 ${ink} shadow-[3px_3px_0_0_#000] ${tilts[i % tilts.length]}`}>
                      <div className="text-[11px] font-bold text-black/60">{label}</div>
                      <div className={`mt-1 ${display} text-xl leading-tight text-black`}>{value}</div>
                    </div>
                  </Reveal>
                ))}
              </div>
              <p className={footnote}>
                Take the last set of each isolation exercise to failure. Most lifters underestimate the reps they have left by about
                one, and a failure set recalibrates the guess. Not on Tuesday or Thursday, and never on the big compound lifts.
              </p>
            </section>

            {/* Fatigue management */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="Recovery & Adjustment Rules" color={INK.purple} />
              </Reveal>
              <p className={sectionIntro}>
                Recovery is part of the program, not an optional extra. Friday and Saturday run back to back, so what gets cut matters
                more than what gets added.
              </p>
              <Panel className="divide-y-2 divide-black">
                {fatigueRules.map(({ when, then }) => (
                  <div key={when} className="px-3 py-2.5">
                    <div className={`${display} text-lg leading-tight text-black`}>{when}</div>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-black">{then}</p>
                  </div>
                ))}
              </Panel>
              <p className={footnote}>
                Don&rsquo;t add sets just to make a session feel harder. Add volume only when recovery is good <em>and</em> the target
                muscle has stopped progressing.
              </p>
            </section>

            {/* Weekly volume */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="Weekly Volume Targets" color={INK.cyan} />
              </Reveal>
              <p className={sectionIntro}>
                Direct sets per muscle per week — {weeklyWorkingSets} in total. The{" "}
                <a
                  href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/"
                  className="underline underline-offset-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ACSM&rsquo;s 2026 position stand
                </a>{" "}
                links more growth to 10 or more sets per muscle group a week, with gains levelling off around 18–20. Chest, back, side
                delts, arms, quads and hamstrings all get at least 10, and calves get 9.
              </p>
              <Panel className="divide-y-2 divide-black">
                {weeklyVolume.map(({ muscle, direct, days, bar, hero, indirect }) => (
                  <div key={muscle} className="px-3 py-2.5" style={hero ? { backgroundColor: INK.yellow } : undefined}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className={`text-sm text-black ${hero ? "font-bold" : ""}`}>{muscle}</span>
                      <span className="shrink-0 text-right text-[13px] text-black">
                        <span className="font-bold tabular-nums">{direct}</span> direct <span className="text-black/60">· {days}</span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-3.5 overflow-hidden border-2 border-black bg-white">
                      <div
                        className="h-full border-r-2 border-black"
                        style={{ width: `${(bar / maxVolumeBar) * 100}%`, background: hero ? stripes(INK.red, "#FF7A70") : INK.cyan }}
                      />
                    </div>
                    {indirect && <p className="mt-1 text-[11px] text-black/60">Indirect: {indirect} — not counted as a direct session.</p>}
                  </div>
                ))}
              </Panel>
              <p className={footnote}>
                Direct working sets only, counted from the sessions above. Compounds also stimulate secondary muscles, but indirect work is
                never counted as a direct session. Each exercise counts toward one muscle only, so these rows add up to the{" "}
                {weeklyWorkingSets} working sets in the week.
              </p>
            </section>

            {/* Arms & delts, 5 days a week */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="Arms & Delts 5× a Week" sub="4-week block" color={INK.pink} />
              </Reveal>
              <p className={sectionIntro}>
                3 sets each of side delts, biceps and triceps Monday to Friday, 1–2 reps short of failure: at the end of Monday,
                Wednesday and Friday, a short session with calf raises on Tuesday, and with the upper-chest fly on Thursday. Saturday&rsquo;s leg day
                and Sunday have no arm work, so elbows and shoulders get two days off in a row. Biceps and triceps go from 2 to 15 direct
                sets a week, side delts from 9 to 15.
              </p>
              <Panel className="space-y-3 p-4 text-[13px] leading-relaxed">
                <p className="font-bold">What the research says</p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    The{" "}
                    <a
                      href="https://jeffnippardmusclelab.com/blogs/science/high-volume-high-frequency-arm-training-in-a-highly-resistance-trained-male-a-single-participant-case-report"
                      className="font-bold underline underline-offset-2"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      daily arm training case report
                    </a>{" "}
                    (Edsey, Pelland, Robinson, Nippard &amp; D&rsquo;Souza, 2026): one trained man did biceps and triceps every day for 30
                    days. Flexed arm size went up 1.6 cm. But his weekly sets doubled (14 → 28 per muscle) and he ate in a 5–10% calorie
                    surplus at the same time, and the authors say it &ldquo;cannot establish&rdquo; that training daily was what worked. It
                    is one person, self-published and not peer reviewed.
                  </li>
                  <li>
                    Controlled trials that keep weekly sets equal find no extra growth from training more often: 3 vs 6 sessions a week grew
                    the same (
                    <a href="https://pubmed.ncbi.nlm.nih.gov/30363041/" className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                      Saric et al., 2019
                    </a>
                    ), and a{" "}
                    <a href="https://pubmed.ncbi.nlm.nih.gov/30236847/" className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                      2019 review
                    </a>{" "}
                    reached the same conclusion.
                  </li>
                  <li>
                    So the gain should come from the <em>extra weekly sets</em>. Five sessions grow as well as seven with the same weekly
                    sets, and leave two full days for elbows and shoulders to recover. In a calorie deficit, expect slower results than the
                    case report&rsquo;s surplus.
                  </li>
                </ul>
              </Panel>
              <p className="text-[13px] leading-relaxed text-black">
                <strong className="font-bold">Test it, don&rsquo;t assume it.</strong> Measure flexed upper-arm circumference on day 1 and
                after 4 weeks — same arm, same time of day, before training (a pump inflates the number). Keep the block if your arms grew
                and the main lifts held up; if not, go back to 2–3 arm sessions a week with the same weekly sets. If elbows or shoulders
                ache, drop the Tuesday block first.
              </p>
            </section>

            {/* Nutrition */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="Nutrition During the Cut" color={INK.pink} />
              </Reveal>
              <p className={sectionIntro}>
                Lose fat while preserving training performance and lean mass. The weekly trend decides the next move, not any single reading.
              </p>
              <Panel className="divide-y-2 divide-black">
                {nutrition.map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <span className={`${display} shrink-0 text-lg leading-none text-black`}>{label}</span>
                    <span className="text-right text-[13px] font-bold text-black">{value}</span>
                  </div>
                ))}
              </Panel>
              <div className={`space-y-1.5 ${footnote}`}>
                <p>
                  The more fat there is to lose, the faster you can lose it without losing muscle. Slow down to 0.5–0.75% a week once
                  you&rsquo;re much leaner (roughly under 20–25% body fat on the same scan device), or sooner if your lifts start
                  dropping.
                </p>
                <p>
                  Body-composition scales are good for trends, not single readings: scan on the same device, at the same time of day,
                  under the same conditions, every 4–6 weeks.
                </p>
                <p>Track average weekly weight, waist circumference, gym performance and recovery together — not a single body-composition reading.</p>
                <p>
                  Creatine adds 0.5–2 kg of water on the scale in the first few weeks. That isn&rsquo;t fat, so don&rsquo;t cut calories
                  for it. Timing doesn&rsquo;t matter; taking it every day does.
                </p>
                <p>
                  Caffeine (about 3 mg per kg, ~275 mg) an hour before training helps performance, but not late in the day. Keep alcohol low,
                  and never drink heavily after training. Don&rsquo;t train fasted.
                </p>
              </div>
              <SafetyNote>
                If medication substantially reduces your appetite, don&rsquo;t let protein, hydration or total intake drift too low.
                Follow your prescribing clinician&rsquo;s instructions for any medication.
              </SafetyNote>
            </section>

            {/* Research */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="What the Research Says" color={INK.cyan} />
              </Reveal>
              <p className={sectionIntro}>
                The main choices in this program and the studies behind them. Most trials are small, so treat each as a good bet, not a
                guarantee.
              </p>
              <Panel className="divide-y-2 divide-black">
                {evidence.map(({ change, finding, sources }) => (
                  <div key={change} className="px-3 py-2.5">
                    <div className={`${display} text-lg leading-tight text-black`}>{change}</div>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-black">
                      {finding}{" "}
                      <span className="text-black/60">
                        (
                        {sources.map((src, i) => (
                          <React.Fragment key={src.href}>
                            {i > 0 && "; "}
                            <a href={src.href} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
                              {src.label}
                            </a>
                          </React.Fragment>
                        ))}
                        )
                      </span>
                    </p>
                  </div>
                ))}
              </Panel>
            </section>

            {/* Weekly review */}
            <section className="space-y-4">
              <Reveal>
                <SectionTitle title="Weekly Review" color={INK.yellow} />
              </Reveal>
              <p className={sectionIntro}>
                Record these every week. Review the trend every two weeks before changing calories, cardio or volume — not sooner.
              </p>
              <ol className="space-y-2.5">
                {weeklyReview.map((item, i) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className={`grid h-7 w-7 shrink-0 place-items-center border-2 border-black bg-black ${display} text-base leading-none text-white`}>
                      {i + 1}
                    </span>
                    <span className="text-sm text-black">{item}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Final principle */}
            <Reveal>
              <Panel color={INK.yellow} dots className="rotate-[0.5deg] p-4">
                <h2 className={`${display} mb-2 text-3xl leading-none text-black`}>Final Training Principle</h2>
                <p className="text-base font-bold leading-relaxed text-black">
                  Train hard enough to stimulate growth, use progressive overload to measure improvement, and manage fatigue so that you
                  can repeat high-quality sessions consistently.
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-black/70">
                  Hypertrophy is the primary objective. Powerlifting-style strength gains are welcome when they support it, but they are
                  not worth sacrificing recovery or productive muscle-building volume.
                </p>
              </Panel>
            </Reveal>
          </div>
        )}

        {/* Credit */}
        <p className="border-t-2 border-dashed border-black/30 pt-4 text-center text-[11px] leading-relaxed text-black/60">
          Muscle data from{" "}
          <a
            href="https://github.com/hasaneyldrm/exercises-dataset"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-black underline underline-offset-2 hover:text-[#E5221A]"
          >
            ExerciseDB
          </a>
          {" · "}
          3D demos from{" "}
          <a
            href="https://github.com/cihataykas/talktofit-3d-exercises"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-black underline underline-offset-2 hover:text-[#E5221A]"
          >
            TalktoFit 3D Exercises
          </a>{" "}
          with machines from{" "}
          <a
            href="https://github.com/devteamdrew/gym3d"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-black underline underline-offset-2 hover:text-[#E5221A]"
          >
            gym3d
          </a>{" "}
          (
          <a href="/exercises-3d/LICENSE.txt" className="underline underline-offset-2">
            MIT
          </a>
          ){" · "}
          Stretch photos from{" "}
          <a
            href="https://github.com/yuhonas/free-exercise-db"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-black underline underline-offset-2 hover:text-[#E5221A]"
          >
            free-exercise-db
          </a>{" "}
          (public domain)
        </p>
      </main>

      <SiteFooter className="max-w-2xl px-4" />
    </div>
  )
}
