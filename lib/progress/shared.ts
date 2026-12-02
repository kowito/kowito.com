/*
 * Shapes and rules shared by the progress API (lib/progress/server.ts) and the
 * log page (app/personal-training/progress). No runtime dependencies, so both sides can import it.
 */

export const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const
export type Day = (typeof DAYS)[number]

/** One logged set. `exercise` is the slug of the exercise's name (see exerciseSlug). */
export type LoggedSet = {
  date: string
  exercise: string
  set: number
  weight: number
  reps: number
  day: Day
}

export type SessionState = {
  signedIn: boolean
  /** A passkey is registered, so sign-in is possible. */
  hasPasskey: boolean
  /** The server has a setup code, so the first passkey can be registered. */
  setupOpen: boolean
}

export const LIMITS = { maxSet: 20, maxWeight: 1000, maxReps: 100 } as const

/**
 * Logs are keyed by exercise name, so the same lift on two days (Monday's and
 * Friday's lateral raise) shares one history. Renaming an exercise starts a new one.
 */
export function exerciseSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value)
}

/** Returns the set if every field is in range, otherwise a reason. */
export function parseSet(input: unknown): LoggedSet | string {
  if (!input || typeof input !== "object") return "Expected a JSON object"
  const { date, exercise, set, weight, reps, day } = input as Record<string, unknown>
  if (!isDate(date)) return "date must be YYYY-MM-DD"
  if (typeof exercise !== "string" || !/^[a-z0-9-]{1,80}$/.test(exercise)) return "exercise must be a slug"
  if (!Number.isInteger(set) || (set as number) < 1 || (set as number) > LIMITS.maxSet) return `set must be 1–${LIMITS.maxSet}`
  if (typeof weight !== "number" || !Number.isFinite(weight) || weight < 0 || weight > LIMITS.maxWeight)
    return `weight must be 0–${LIMITS.maxWeight} kg`
  if (!Number.isInteger(reps) || (reps as number) < 0 || (reps as number) > LIMITS.maxReps) return `reps must be 0–${LIMITS.maxReps}`
  if (typeof day !== "string" || !(DAYS as readonly string[]).includes(day)) return "day must be a weekday name"
  return { date, exercise, set: set as number, weight: Math.round(weight * 100) / 100, reps: reps as number, day: day as Day }
}
