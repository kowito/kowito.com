import { describe, expect, it } from "vitest"
import { exerciseSlug, parseSet, type LoggedSet } from "@/lib/progress/shared"
import { lastSessionBefore, liftingDays, localToday, plannedWeight, sessionsOf, topSet, trackedExercises, weekdayOf } from "./log"
import { dayPrograms } from "../program"

const set = (date: string, n: number, weight: number, reps: number, exercise = "pec-deck-chest-fly"): LoggedSet => ({
  date,
  exercise,
  set: n,
  weight,
  reps,
  day: "monday",
})

describe("training log helpers", () => {
  it("reads weekdays and today in local time", () => {
    expect(weekdayOf("2026-12-02")).toBe("wednesday")
    expect(weekdayOf("2026-12-06")).toBe("sunday")
    expect(localToday(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05")
  })

  it("logs only the lifting days, and each exercise once", () => {
    expect(liftingDays.every((d) => dayPrograms[d].work.length > 0)).toBe(true)
    const slugs = trackedExercises.map((e) => e.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const e of trackedExercises) expect(parseSet({ ...set("2026-12-02", 1, 1, 1), exercise: e.slug }), e.name).not.toBeTypeOf("string")
  })

  it("slugs names the way the API accepts", () => {
    expect(exerciseSlug("45-Degree Leg Press — High Foot Placement")).toBe("45-degree-leg-press-high-foot-placement")
    expect(exerciseSlug("Pec Deck / Chest Fly")).toBe("pec-deck-chest-fly")
  })

  it("groups sessions and finds last time", () => {
    const sets = [set("2026-11-30", 2, 40, 10), set("2026-11-30", 1, 40, 12), set("2026-11-23", 1, 37.5, 12), set("2026-11-30", 1, 50, 8, "other")]
    const sessions = sessionsOf(sets, "pec-deck-chest-fly")
    expect(sessions.map((s) => s.date)).toEqual(["2026-11-23", "2026-11-30"])
    expect(sessions[1].sets.map((s) => s.set)).toEqual([1, 2])
    expect(lastSessionBefore(sets, "pec-deck-chest-fly", "2026-11-30")?.date).toBe("2026-11-23")
    expect(lastSessionBefore(sets, "pec-deck-chest-fly", "2026-12-07")?.date).toBe("2026-11-30")
    expect(topSet(sessions[1])).toEqual({ weight: 40, reps: 12 })
  })

  it("reads the planned weight's leading number", () => {
    const base = Object.values(dayPrograms).find((d) => d.work.length)!.work[0]
    expect(plannedWeight({ ...base, weight: "12.5 KG / hand" })).toBe(12.5)
    expect(plannedWeight({ ...base, weight: "280–300 KG (trial)" })).toBe(280)
    expect(plannedWeight({ ...base, weight: "To be determined" })).toBeNull()
    expect(plannedWeight({ ...base, weight: undefined })).toBeNull()
  })
})
