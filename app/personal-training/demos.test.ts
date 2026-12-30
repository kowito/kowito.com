import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"
import clips from "./clips.json"
import { exercises, type Exercise } from "./program"

const all: Exercise[] = Object.values(exercises)

describe("exercise demos", () => {
  it("has the files for every 3D demo in the program (run `pnpm exercises`)", () => {
    const used = [...new Set(all.flatMap((e) => e.clip ?? []))].sort()
    expect(Object.keys(clips)).toEqual(used)
    const files = used.flatMap((id) => [`clips/${id}-male.bin`, `stills/${id}-0.webp`, `stills/${id}-1.webp`])
    expect(files.filter((file) => !existsSync(`public/exercises-3d/${file}`))).toEqual([])
  })

  it("has photos for the exercises without one", () => {
    const photos = all.filter((e) => !e.clip).flatMap((e) => [0, 1].map((n) => `public/exercises/${e.img}/${n}.jpg`))
    expect(photos.filter((file) => !existsSync(file))).toEqual([])
  })
})
