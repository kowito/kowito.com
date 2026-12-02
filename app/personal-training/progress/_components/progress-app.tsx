"use client"

import React from "react"
import { browserSupportsWebAuthn } from "@simplewebauthn/browser"
import { Check, ChevronLeft, ChevronRight, KeyRound, LogOut, Plus, X } from "lucide-react"
import { INK, Panel, PageTitle, RED_TEXT, SectionTitle, Sticker, buttonClass } from "@/components/comic"
import { ApiError, createPasskey, getSession, listSets, removeSet, saveSet, signIn, signOut } from "@/lib/progress/client"
import { exerciseSlug, LIMITS, type LoggedSet, type SessionState } from "@/lib/progress/shared"
import { dayPrograms, type DayKey, type Exercise } from "../../program"
import {
  formatDate,
  lastSessionBefore,
  liftingDays,
  localToday,
  loggedDay,
  plannedWeight,
  sessionsOf,
  setLabel,
  topSet,
  trackedExercises,
  weekdayOf,
} from "../log"
import { EmptyChart, HistoryChart } from "./history-chart"

const errorText = "text-[13px] font-bold"

function Title() {
  return (
    <PageTitle compact className="pt-2" color={INK.cyan} kicker="Meanwhile, in the logbook…" title="Training Log">
      <p className="max-w-xl text-base leading-relaxed text-black">
        Every set, weight × reps, against the{" "}
        <a href="/personal-training" className="font-bold underline decoration-2 underline-offset-2">
          4-day program
        </a>
        . Private: only my passkey opens it.
      </p>
    </PageTitle>
  )
}

// ─── Entry: session gate ─────────────────────────────────────────────────────

export function ProgressApp() {
  const [session, setSession] = React.useState<SessionState | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const refresh = React.useCallback(() => {
    getSession().then(
      (s) => {
        setSession(s)
        setError(null)
      },
      (e: Error) => setError(e.message),
    )
  }, [])

  React.useEffect(refresh, [refresh])

  return (
    <div className="space-y-10">
      <Title />
      {error ? (
        <Panel className="space-y-3 p-4">
          <p className={errorText} style={{ color: RED_TEXT }}>
            {error}
          </p>
          <button type="button" className={buttonClass("sm")} onClick={refresh}>
            Try again
          </button>
        </Panel>
      ) : !session ? (
        <p className="text-sm text-black/60">Checking your session…</p>
      ) : session.signedIn ? (
        <Logbook onSignedOut={refresh} />
      ) : (
        <SignIn session={session} onDone={refresh} />
      )}
    </div>
  )
}

// ─── Sign in / first passkey ─────────────────────────────────────────────────

function SignIn({ session, onDone }: { session: SessionState; onDone: () => void }) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [code, setCode] = React.useState("")

  const run = (action: () => Promise<void>) => async () => {
    setBusy(true)
    setError(null)
    try {
      await action()
      onDone()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!browserSupportsWebAuthn()) {
    return (
      <Panel className="p-4 text-sm">
        This browser can&rsquo;t use passkeys. Open the log in Safari, Chrome or Edge on a phone or computer with Face ID, Touch ID or
        a screen lock.
      </Panel>
    )
  }

  if (session.hasPasskey) {
    return (
      <Panel className="space-y-4 p-5">
        <p className="text-sm leading-relaxed">This log is private. Sign in with the passkey saved on your phone or Mac.</p>
        <button type="button" disabled={busy} onClick={run(signIn)} className={buttonClass("lg", "disabled:opacity-60")} style={{ backgroundColor: INK.yellow }}>
          <KeyRound className="h-5 w-5" strokeWidth={3} />
          {busy ? "Waiting for passkey…" : "Sign in with passkey"}
        </button>
        {error && (
          <p className={errorText} style={{ color: RED_TEXT }} role="alert">
            {error}
          </p>
        )}
      </Panel>
    )
  }

  if (!session.setupOpen) {
    return (
      <Panel className="space-y-2 p-5 text-sm leading-relaxed">
        <p className="font-bold">No passkey yet, and setup is closed.</p>
        <p>
          Set a <code className="font-mono">PASSKEY_SETUP_CODE</code> secret on the Cloudflare Pages project, redeploy, then come back here
          to create the passkey.
        </p>
      </Panel>
    )
  }

  return (
    <Panel className="p-5">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void run(() => createPasskey(code))()
        }}
      >
        <div className="space-y-1">
          <p className="font-bold">Create the owner passkey</p>
          <p className="text-sm leading-relaxed text-black/70">
            Enter the setup code from Cloudflare (<code className="font-mono">PASSKEY_SETUP_CODE</code>). Once a passkey exists, the code
            stops working; more devices are added from inside the log.
          </p>
        </div>
        <input
          type="password"
          autoComplete="off"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Setup code"
          aria-label="Setup code"
          className="w-full border-2 border-black bg-white px-3 py-2 text-base shadow-[2px_2px_0_0_#000] outline-none focus:ring-4 focus:ring-black/20"
        />
        <button type="submit" disabled={busy || !code.trim()} className={buttonClass("md", "disabled:opacity-60")} style={{ backgroundColor: INK.yellow }}>
          <KeyRound className="h-5 w-5" strokeWidth={3} />
          {busy ? "Waiting for passkey…" : "Create passkey"}
        </button>
        {error && (
          <p className={errorText} style={{ color: RED_TEXT }} role="alert">
            {error}
          </p>
        )}
      </form>
    </Panel>
  )
}

// ─── Logbook ─────────────────────────────────────────────────────────────────

const shortDay = (d: DayKey) => d.slice(0, 3)

function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00`)
  d.setDate(d.getDate() + days)
  return localToday(d)
}

function Logbook({ onSignedOut }: { onSignedOut: () => void }) {
  const [sets, setSets] = React.useState<LoggedSet[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [date, setDate] = React.useState(localToday)
  const [picked, setPicked] = React.useState<Record<string, DayKey>>({})
  const [note, setNote] = React.useState<string | null>(null)

  const load = React.useCallback(() => {
    listSets().then(
      (s) => {
        setSets(s)
        setLoadError(null)
      },
      (e: Error) => (e instanceof ApiError && e.status === 401 ? onSignedOut() : setLoadError(e.message)),
    )
  }, [onSignedOut])

  React.useEffect(load, [load])

  const weekday = weekdayOf(date)
  const day: DayKey | null =
    picked[date] ?? (sets && loggedDay(sets, date)) ?? (liftingDays.includes(weekday) ? weekday : null)

  const upsert = (s: LoggedSet) =>
    setSets((all) => [...(all ?? []).filter((x) => !(x.date === s.date && x.exercise === s.exercise && x.set === s.set)), s])
  const drop = (k: Pick<LoggedSet, "date" | "exercise" | "set">) =>
    setSets((all) => (all ?? []).filter((x) => !(x.date === k.date && x.exercise === k.exercise && x.set === k.set)))

  const onAuthError = (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) onSignedOut()
  }

  const addPasskey = async () => {
    setNote(null)
    try {
      await createPasskey()
      setNote("Passkey added. This device can now sign in too.")
    } catch (e) {
      onAuthError(e)
      setNote((e as Error).message)
    }
  }

  const logOut = async () => {
    await signOut().catch(() => undefined)
    onSignedOut()
  }

  return (
    <div className="space-y-10">
      {/* Date & account */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={buttonClass("sm", "px-2")} onClick={() => setDate(shiftDate(date, -1))} aria-label="Previous day">
            <ChevronLeft className="h-4 w-4" strokeWidth={3} />
          </button>
          <input
            type="date"
            value={date}
            max={localToday()}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            aria-label="Workout date"
            className="border-[3px] border-black bg-white px-2 py-1 text-base font-bold shadow-[3px_3px_0_0_#000]"
          />
          <button
            type="button"
            className={buttonClass("sm", "px-2 disabled:opacity-40")}
            onClick={() => setDate(shiftDate(date, 1))}
            disabled={date >= localToday()}
            aria-label="Next day"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={3} />
          </button>
          {date !== localToday() && (
            <button type="button" className={buttonClass("sm")} onClick={() => setDate(localToday())}>
              Today
            </button>
          )}
          <span className="ml-auto flex gap-2">
            <button type="button" className={buttonClass("sm")} onClick={addPasskey} title="Add a passkey for another device">
              <KeyRound className="h-4 w-4" strokeWidth={3} />
              <span className="sr-only sm:not-sr-only">Add device</span>
            </button>
            <button type="button" className={buttonClass("sm")} onClick={logOut}>
              <LogOut className="h-4 w-4" strokeWidth={3} />
              <span className="sr-only sm:not-sr-only">Sign out</span>
            </button>
          </span>
        </div>
        {note && <p className="text-[13px] font-bold">{note}</p>}

        {/* Which workout */}
        <div className="space-y-2">
          {!day && <p className="text-sm">No workout planned on {formatDate(date)}. Pick the one you did:</p>}
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Workout">
            {liftingDays.map((d) => {
              const on = d === day
              return (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPicked((p) => ({ ...p, [date]: d }))}
                  className={`border-[3px] border-black px-3 py-1 text-sm font-bold capitalize text-black ${
                    on ? "translate-x-[2px] translate-y-[2px] shadow-[1px_1px_0_0_#000]" : "bg-white shadow-[3px_3px_0_0_#000]"
                  }`}
                  style={on ? { backgroundColor: dayPrograms[d].color } : undefined}
                >
                  {shortDay(d)}
                  <span className="ml-1 font-normal normal-case">· {dayPrograms[d].title.split(/[,+]/)[0].trim()}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {loadError ? (
        <Panel className="space-y-3 p-4">
          <p className={errorText} style={{ color: RED_TEXT }}>
            {loadError}
          </p>
          <button type="button" className={buttonClass("sm")} onClick={load}>
            Try again
          </button>
        </Panel>
      ) : !sets ? (
        <p className="text-sm text-black/60">Loading your sets…</p>
      ) : (
        <>
          {day && (
            <section className="space-y-4">
              <SectionTitle title={dayPrograms[day].title} sub={formatDate(date)} color={INK.yellow} />
              <div className="space-y-5">
                {dayPrograms[day].work.map((exercise) => (
                  <ExerciseLog
                    key={`${date}-${exercise.name}`}
                    exercise={exercise}
                    date={date}
                    day={day}
                    sets={sets}
                    onSaved={upsert}
                    onRemoved={drop}
                    onAuthError={onAuthError}
                  />
                ))}
              </div>
            </section>
          )}
          <History sets={sets} preferred={day ? exerciseSlug(dayPrograms[day].work[0].name) : trackedExercises[0].slug} />
        </>
      )}
    </div>
  )
}

// ─── One exercise ────────────────────────────────────────────────────────────

type SetKey = Pick<LoggedSet, "date" | "exercise" | "set">

function ExerciseLog({
  exercise,
  date,
  day,
  sets,
  onSaved,
  onRemoved,
  onAuthError,
}: {
  exercise: Exercise
  date: string
  day: DayKey
  sets: LoggedSet[]
  onSaved: (s: LoggedSet) => void
  onRemoved: (k: SetKey) => void
  onAuthError: (e: unknown) => void
}) {
  const slug = exerciseSlug(exercise.name)
  const today = sets.filter((s) => s.exercise === slug && s.date === date)
  const last = lastSessionBefore(sets, slug, date)
  const [extra, setExtra] = React.useState(0)
  const rows = Math.max(exercise.sets, ...today.map((s) => s.set)) + extra
  const planned = plannedWeight(exercise)
  const done = today.length

  return (
    <Panel className="p-3.5 sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-bold leading-snug">{exercise.name}</h3>
          <p className="text-[12px] leading-snug text-black/70">
            {exercise.sets} × {exercise.reps}
            {exercise.intensity && ` · ${exercise.intensity}`}
            {exercise.weight && ` · plan ${exercise.weight}`}
          </p>
        </div>
        {done > 0 && (
          <Sticker color={done >= exercise.sets ? INK.green : "#fff"} className="shrink-0 tabular-nums">
            {done}/{exercise.sets}
          </Sticker>
        )}
      </div>
      <p className="mt-1.5 text-[12px] leading-snug">
        {last ? (
          <>
            <span className="font-bold">Last · {formatDate(last.date)}:</span> <span className="tabular-nums">{last.sets.map(setLabel).join(" · ")}</span>
          </>
        ) : (
          <span className="text-black/60">First time logging this.</span>
        )}
      </p>

      <div className="mt-3 space-y-2">
        {Array.from({ length: rows }, (_, i) => i + 1).map((n) => {
          const logged = today.find((s) => s.set === n)
          const prev = last?.sets.find((s) => s.set === n) ?? last?.sets.at(-1)
          const suggestion = prev ? { weight: prev.weight, reps: prev.reps } : planned !== null ? { weight: planned, reps: null } : null
          return (
            <SetRow
              key={n}
              n={n}
              keyOf={{ date, exercise: slug, set: n }}
              day={day}
              logged={logged}
              suggestion={suggestion}
              repsHint={String(exercise.reps)}
              onSaved={onSaved}
              onRemoved={onRemoved}
              onAuthError={onAuthError}
            />
          )
        })}
      </div>
      {rows < LIMITS.maxSet && (
        <button type="button" onClick={() => setExtra((x) => x + 1)} className="mt-3 inline-flex items-center gap-1 text-[13px] font-bold underline underline-offset-2">
          <Plus className="h-3.5 w-3.5" strokeWidth={3} />
          Add set
        </button>
      )}
    </Panel>
  )
}

function SetRow({
  n,
  keyOf,
  day,
  logged,
  suggestion,
  repsHint,
  onSaved,
  onRemoved,
  onAuthError,
}: {
  n: number
  keyOf: SetKey
  day: DayKey
  logged?: LoggedSet
  suggestion: { weight: number; reps: number | null } | null
  repsHint: string
  onSaved: (s: LoggedSet) => void
  onRemoved: (k: SetKey) => void
  onAuthError: (e: unknown) => void
}) {
  const start = logged ?? suggestion
  const [weight, setWeight] = React.useState(start ? String(start.weight) : "")
  const [reps, setReps] = React.useState(start?.reps != null ? String(start.reps) : "")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const w = Number(weight.replace(",", "."))
  const r = Number(reps)
  const valid = weight.trim() !== "" && reps.trim() !== "" && Number.isFinite(w) && w >= 0 && w <= LIMITS.maxWeight && Number.isInteger(r) && r >= 0 && r <= LIMITS.maxReps
  const saved = !!logged && logged.weight === w && logged.reps === r

  const save = async () => {
    if (!valid || saved || busy) return
    setBusy(true)
    setError(null)
    try {
      onSaved(await saveSet({ ...keyOf, weight: w, reps: r, day }))
    } catch (e) {
      onAuthError(e)
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await removeSet(keyOf)
      onRemoved(keyOf)
    } catch (e) {
      onAuthError(e)
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const field = `border-2 border-black px-2 py-1.5 text-base tabular-nums outline-none focus:ring-4 focus:ring-black/20 ${saved ? "font-bold" : ""}`

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <span className="w-7 shrink-0 text-[12px] font-bold text-black/70">#{n}</span>
        <input
          inputMode="decimal"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
          placeholder="kg"
          aria-label={`Set ${n} weight in kg`}
          className={`${field} w-[4.5rem] min-w-0`}
          style={{ backgroundColor: saved ? "#E3FBEF" : "#fff" }}
        />
        <span className="text-[12px] text-black/60">kg ×</span>
        <input
          inputMode="numeric"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
          placeholder={repsHint}
          aria-label={`Set ${n} reps`}
          className={`${field} w-[4.5rem] min-w-0`}
          style={{ backgroundColor: saved ? "#E3FBEF" : "#fff" }}
        />
        {saved ? (
          <span
            className="flex h-9 w-12 shrink-0 items-center justify-center border-2 border-black shadow-[2px_2px_0_0_#000]"
            style={{ backgroundColor: INK.green }}
            title="Logged"
          >
            <Check className="h-5 w-5" strokeWidth={3.5} aria-label="Logged" />
          </span>
        ) : (
          <button
            type="button"
            onClick={save}
            disabled={!valid || busy}
            className="h-9 w-12 shrink-0 border-2 border-black text-[13px] font-bold shadow-[2px_2px_0_0_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-40"
            style={{ backgroundColor: INK.yellow }}
          >
            {busy ? "…" : logged ? "Save" : "Log"}
          </button>
        )}
        {logged && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="flex h-9 w-8 shrink-0 items-center justify-center text-black/50 hover:text-black disabled:opacity-40"
            aria-label={`Delete set ${n}`}
            title="Delete this set"
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        )}
      </div>
      {error && (
        <p className="ml-8 mt-1 text-[12px] font-bold" style={{ color: RED_TEXT }} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

// ─── History ─────────────────────────────────────────────────────────────────

function History({ sets, preferred }: { sets: LoggedSet[]; preferred: string }) {
  const [chosen, setChosen] = React.useState<string | null>(null)
  const slug = chosen ?? preferred
  const name = trackedExercises.find((e) => e.slug === slug)?.name ?? slug
  const sessions = sessionsOf(sets, slug)
  const best = sessions.reduce<{ weight: number; reps: number; date: string } | null>((b, s) => {
    const t = topSet(s)
    return !b || t.weight > b.weight || (t.weight === b.weight && t.reps > b.reps) ? { ...t, date: s.date } : b
  }, null)
  // Logged exercises that have since left the program keep their history.
  const retired = [...new Set(sets.map((s) => s.exercise))].filter((e) => !trackedExercises.some((t) => t.slug === e))

  return (
    <section className="space-y-4">
      <SectionTitle title="History" color={INK.green} />
      <select
        value={slug}
        onChange={(e) => setChosen(e.target.value)}
        aria-label="Exercise"
        className="w-full border-[3px] border-black bg-white px-2 py-2 text-base font-bold shadow-[3px_3px_0_0_#000]"
      >
        {trackedExercises.map((e) => (
          <option key={e.slug} value={e.slug}>
            {e.name}
          </option>
        ))}
        {retired.length > 0 && (
          <optgroup label="No longer in the program">
            {retired.map((e) => (
              <option key={e} value={e}>
                {e.replace(/-/g, " ")}
              </option>
            ))}
          </optgroup>
        )}
      </select>

      <Panel className="space-y-3 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="text-sm font-bold">Top set per session (kg)</p>
          {best && (
            <p className="text-[12px] text-black/70">
              Best <span className="font-bold tabular-nums text-black">{setLabel(best)} kg</span> · {formatDate(best.date, true)}
            </p>
          )}
        </div>
        {sessions.length ? <HistoryChart sessions={sessions} name={name} /> : <EmptyChart />}
      </Panel>

      {sessions.length > 0 && (
        <Panel className="divide-y-2 divide-black">
          {[...sessions].reverse().map((s) => (
            <div key={s.date} className="flex items-baseline justify-between gap-3 px-3 py-2 text-[13px]">
              <span className="shrink-0 font-bold">{formatDate(s.date, true)}</span>
              <span className="text-right tabular-nums">{s.sets.map(setLabel).join(" · ")}</span>
            </div>
          ))}
        </Panel>
      )}
    </section>
  )
}
