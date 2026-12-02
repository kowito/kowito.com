/*
 * Pure helpers for the training log: dates, which exercises to show, and what was lifted last time.
 */

import { exerciseSlug, type LoggedSet } from "@/lib/progress/shared"
import { dayKeys, dayPrograms, type DayKey, type Exercise } from "../program"

/** Days with lifting work, in week order. */
export const liftingDays: DayKey[] = dayKeys.filter((d) => dayPrograms[d].work.length > 0)

/** Every exercise that can be logged, once each, in program order. */
export const trackedExercises: { slug: string; name: string }[] = (() => {
  const seen = new Map<string, string>()
  for (const day of liftingDays)
    for (const e of dayPrograms[day].work) {
      const slug = exerciseSlug(e.name)
      if (!seen.has(slug)) seen.set(slug, e.name)
    }
  return [...seen].map(([slug, name]) => ({ slug, name }))
})()

/** Today as YYYY-MM-DD in the browser's time zone — the gym's day, not UTC's. */
export function localToday(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

const atNoon = (date: string) => new Date(`${date}T12:00:00`)

export function weekdayOf(date: string): DayKey {
  return dayKeys[(atNoon(date).getDay() + 6) % 7] // getDay: 0 = Sunday; dayKeys starts on Monday
}

export function formatDate(date: string, withYear = false): string {
  return atNoon(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) })
}

export type Session = { date: string; sets: LoggedSet[] }

/** One exercise's sessions, oldest first. */
export function sessionsOf(sets: LoggedSet[], exercise: string): Session[] {
  const byDate = new Map<string, LoggedSet[]>()
  for (const s of sets) if (s.exercise === exercise) byDate.set(s.date, [...(byDate.get(s.date) ?? []), s])
  return [...byDate]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, list]) => ({ date, sets: list.sort((a, b) => a.set - b.set) }))
}

/** The latest session of this exercise before `date`. */
export function lastSessionBefore(sets: LoggedSet[], exercise: string, date: string): Session | null {
  const earlier = sessionsOf(sets, exercise).filter((s) => s.date < date)
  return earlier.at(-1) ?? null
}

/** The heaviest set, and the most reps done at that weight. */
export function topSet(session: Session): { weight: number; reps: number } {
  const weight = Math.max(...session.sets.map((s) => s.weight))
  const reps = Math.max(...session.sets.filter((s) => s.weight === weight).map((s) => s.reps))
  return { weight, reps }
}

/** The leading number of a planned weight ("25 KG / hand" → 25); null for "To be determined". */
export function plannedWeight(exercise: Exercise): number | null {
  const m = exercise.weight?.match(/^\s*(\d+(?:\.\d+)?)/)
  return m ? Number(m[1]) : null
}

/** Which program day a date's sets were logged under, if any. */
export function loggedDay(sets: LoggedSet[], date: string): DayKey | null {
  return sets.find((s) => s.date === date)?.day ?? null
}

/** "40 × 12" — kg are implied everywhere in the log. */
export const setLabel = (s: { weight: number; reps: number }) => `${s.weight} × ${s.reps}`
