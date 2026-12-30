import { INK } from "@/components/comic"

/*
 * The weekly program: every exercise and every day. Shared by the program page
 * and the progress log, so a change here shows up in both.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type Muscle = "Chest" | "Back" | "Shoulders" | "Triceps" | "Biceps" | "Legs" | "Glutes" | "Core"

export type Exercise = {
  name: string
  machine: string
  altMachine?: string
  setup: string
  sets: number
  reps: number | string
  /** Optional intensity tag, e.g. "RIR 1–2". */
  intensity?: string
  tempo: string
  rest: string
  cues: readonly string[]
  muscle: Muscle
  target?: string
  secondaryMuscles?: readonly string[]
  weight?: string
  video?: string
  /** 3D demo: an id from the TalktoFit 3D Exercises catalogue. Run `pnpm exercises` after changing one. */
  clip?: string
  /** For exercises without a 3D demo: folder under /public/exercises with 0.jpg (start) and 1.jpg (end). */
  img?: string
  /** Shown under the demo when it is a close variant, not this exact setup. */
  demoNote?: string
  /** Highlighted caveat — e.g. a set that is optional when fatigue is high. */
  note?: string
}

// ─── Exercise Library (single source of truth) ───────────────────────────────

export const exercises = {
  thoracicOpener: {
    name: "Thoracic Rotation (Open Book)",
    clip: "open-book-rotation",
    demoNote: "Go further than shown: open the arm all the way to the floor behind you",
    target: "Thoracic Spine",
    secondaryMuscles: ["Chest", "Obliques"],
    machine: "Mat / Chair",
    setup: "Lie on your side, knees stacked at 90°, arms extended straight in front at shoulder height. Seated version: sit tall, hands behind your head, elbows wide",
    sets: 1,
    reps: "8 per side",
    tempo: "Sweep the top arm in a wide arc across your body and open to the floor behind you — hold the end range 3s, return slowly",
    rest: "—",
    cues: [
      "Keep your knees glued together on the floor",
      "Rotate from the mid-back, not the lower back",
      "Follow your hand with your eyes",
      "A mobile T-spine is what lets you set a proper incline press arch"
    ],
    muscle: "Back" as Muscle,
    video: "https://www.youtube.com/watch?v=YMswmjk7Qj4",
  },
  shoulderMobility: {
    name: "Shoulder Pass-Throughs + Wall Slides",
    clip: "broomstick-pass-throughs",
    demoNote: "Shows the pass-throughs; the wall slides are described below",
    target: "Shoulders",
    secondaryMuscles: ["Upper Back", "Rotator Cuff"],
    machine: "Resistance Band / Broomstick + Wall",
    setup: "Hold a band or broomstick wide with straight arms in front of your hips. For wall slides, stand with your back, head and forearms flat against a wall",
    sets: 1,
    reps: "10 pass-throughs + 10 slides",
    tempo: "Pass the band overhead and behind with locked elbows; slide the forearms overhead keeping contact with the wall",
    rest: "—",
    cues: [
      "Keep your ribs down — don't arch to fake range",
      "Widen your grip if the shoulders pinch",
      "Cheap insurance for the pressing and pulling that follows",
      "Never force through a sharp pain"
    ],
    muscle: "Shoulders" as Muscle,
    video: "https://www.youtube.com/watch?v=riVxa9By-pM",
  },
  lowerBackStretch: {
    name: "Lower Back Stretch (Child's Pose)",
    img: "lowerBackStretch",
    target: "Lower Back",
    secondaryMuscles: ["Lats"],
    machine: "Mat",
    setup: "Kneel on the mat, sit back on your heels, fold forward and extend your arms in front. Rest your forehead on the mat",
    sets: 1,
    reps: "90 sec",
    tempo: "Hold the stretch, breathe deeply, let your lower back release",
    rest: "—",
    cues: [
      "Sit your hips back toward your heels",
      "Extend your arms forward",
      "Breathe deeply into your lower back",
      "Let gravity do the work"
    ],
    muscle: "Core" as Muscle,
    video: "https://www.youtube.com/watch?v=_ZX_zTOBgp8",
  },
  hipFlexorStretch: {
    name: "Hip Flexor Stretch (Couch Stretch)",
    img: "hipFlexorStretch",
    target: "Hip Flexors",
    secondaryMuscles: ["Quads"],
    machine: "Wall / Couch / Mat",
    setup: "Kneel in front of a wall or couch. Place one foot flat on the floor in front, the other shin vertical against the wall behind you. Keep your torso upright",
    sets: 1,
    reps: "90 sec per side",
    tempo: "Hold the stretch, breathe deeply, relax into it",
    rest: "—",
    cues: [
      "Keep your torso upright",
      "Squeeze the glute on the stretched side",
      "Breathe deeply and relax",
      "Don't arch your lower back"
    ],
    muscle: "Core" as Muscle,
    video: "https://www.youtube.com/watch?v=QiKl5UoiG5c",
  },
  gluteBridge: {
    name: "Glute Bridge",
    clip: "glute-bridge",
    target: "Glutes",
    secondaryMuscles: ["Hamstrings", "Core"],
    machine: "Bodyweight / Mat",
    setup: "Lie on your back, knees bent, feet flat on the floor hip-width apart. Arms at your sides, palms down",
    sets: 1,
    reps: 15,
    tempo: "Drive hips up, squeeze glutes at the top for 1s, lower under control",
    rest: "30 sec",
    cues: [
      "Drive through your heels",
      "Squeeze glutes hard at the top",
      "Don't hyperextend your back",
      "Wakes the glutes up before heavy pressing with the legs"
    ],
    muscle: "Glutes" as Muscle,
    video: "https://www.youtube.com/watch?v=XLXGydU5DdU",
  },
  deadBug: {
    name: "Dead Bug",
    clip: "dead-bug",
    target: "Core",
    secondaryMuscles: ["Hip Flexors", "Lower Back"],
    machine: "Bodyweight / Mat",
    setup: "Lie on your back, arms extended toward the ceiling, hips and knees bent at 90°. Press your lower back into the floor",
    sets: 1,
    reps: 10,
    tempo: "Slow and controlled — extend opposite arm and leg, return, repeat",
    rest: "30 sec",
    cues: [
      "Press lower back flat into the floor",
      "Move slowly, no rushing",
      "Keep your core braced throughout",
      "Don't let your back arch"
    ],
    muscle: "Core" as Muscle,
    video: "https://www.youtube.com/watch?v=GbSC02oU3To",
  },

  // ── Monday · Chest, Shoulders, Triceps + Light Legs ──
  inclineChestPress: {
    name: "Low-Incline Dumbbell Press",
    clip: "dumbbell-incline-bench-press",
    target: "Upper Chest",
    secondaryMuscles: ["Front Delts", "Triceps"],
    machine: "Dumbbell + Adjustable Bench",
    setup: "Set the bench to about 30°. Pin the shoulder blades into the pad, chest puffed, elbows tucked to roughly 45–60° rather than flared into a T",
    sets: 3,
    reps: "6–10",
    intensity: "RIR 1–2",
    tempo: "Control the lowering phase of every rep, then drive up strongly",
    rest: "3–5 min",
    cues: [
      "Priority upper-chest work for the week",
      "About 30° is the sweet spot: flatter shifts work to the mid chest, past 45° the front delts take over",
      "No sharp elbow pain — reduce load or swap the movement if needed",
      "Leave 1–2 reps in reserve on every set"
    ],
    muscle: "Chest" as Muscle,
    weight: "25 KG / hand",
    video: "https://www.youtube.com/watch?v=U_N0Pjohh9I",
  },
  pecDeck: {
    name: "Pec Deck / Chest Fly",
    clip: "machine-pec-fly",
    target: "Chest",
    secondaryMuscles: ["Front Delts"],
    machine: "Pec Deck / Chest Fly Machine",
    altMachine: "Cable Crossover",
    setup: "Seat set so the handles sit at mid-chest height. Shoulder blades back and down, a fixed slight elbow bend held all set",
    sets: 2,
    reps: "10–15",
    intensity: "RIR 0–2",
    tempo: "Squeeze the handles together, hold the contraction a beat, open slowly into a deep stretch",
    rest: "90–120 sec",
    cues: [
      "Chest stress without taking the press into pain",
      "Elbow angle stays fixed; this is a fly, not a press",
      "Stay 0–2 reps shy of failure",
      "Log the load you settle on"
    ],
    muscle: "Chest" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=ze4JaQCcGLg",
  },
  latPulldownMon: {
    name: "Wide-Grip Lat Pulldown",
    clip: "wide-grip-lat-pulldown",
    target: "Lats",
    secondaryMuscles: ["Biceps", "Upper Back"],
    machine: "Lat Pulldown Machine",
    altMachine: "Single-Arm Cable Pulldown",
    setup: "Sit upright, thigh pad locked down. Grip just outside shoulder width, chest up before the first rep",
    sets: 4,
    reps: "10–12",
    intensity: "RIR 1–2",
    tempo: "Drive the elbows down to your sides, then return slowly to a full overhead stretch",
    rest: "2 min",
    cues: [
      "Lats' first weekly session; Friday's neutral-grip pulldown is the second",
      "Lead with the elbows, don't pull with the hands",
      "Full stretch at the top of every rep; lats grow from the stretch",
      "Lighter than Friday; leave the heavy pulling for the trainer session"
    ],
    muscle: "Back" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=bNmvKpJSWKM",
  },
  dumbbellLateralRaiseMon: {
    name: "Dumbbell Lateral Raise",
    clip: "dumbbell-lateral-raise",
    target: "Side Delts",
    secondaryMuscles: [],
    machine: "Dumbbells",
    altMachine: "Cable Lateral Raise",
    setup: "Stand tall, dumbbells at your sides, a slight fixed bend in the elbows. Shoulders stay down — no shrugging into the traps",
    sets: 3,
    reps: "12–20",
    intensity: "RIR 0–2",
    tempo: "Raise to shoulder height, pause briefly at the top, lower under control",
    rest: "90 sec",
    cues: [
      "Lateral delts are a priority — this is what builds shoulder width",
      "No swinging the torso and no excessive shrugging",
      "Lead with the elbows, pinkies slightly high",
      "If the torso has to swing at 12.5 KG, drop to 8–10 KG — the reps should be the hard part"
    ],
    muscle: "Shoulders" as Muscle,
    weight: "12.5 KG / hand",
    video: "https://www.youtube.com/watch?v=Kl3LEzQ5Zqs",
  },
  tricepsPressMachine: {
    name: "Overhead Cable Triceps Extension",
    clip: "cable-rope-overhead-tricep-extension",
    target: "Triceps",
    secondaryMuscles: [],
    machine: "Cable Machine",
    altMachine: "Triceps Pressdown",
    setup: "Set the cable high enough to keep the elbows tracking comfortably and allow a full extension overhead without discomfort",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 0–2",
    tempo: "Extend hard, return under control to a full stretch",
    rest: "90–120 sec",
    cues: [
      "Direct triceps work with a safer elbow-friendly angle",
      "Keep the elbows stable and avoid flaring the shoulders",
      "Full extension is the goal, not sloppy reps",
      "This is about effective tension, not loading the stack"
    ],
    muscle: "Triceps" as Muscle,
    weight: "14 KG",
    video: "https://www.youtube.com/watch?v=YdB1HMCG2yc",
  },
  legExtensionMon: {
    name: "Leg Extension Machine",
    clip: "machine-leg-extension",
    demoNote: "Recline the backrest further than shown, as described below",
    target: "Quads",
    secondaryMuscles: [],
    machine: "Leg Extension Machine",
    setup: "Recline the backrest as far as it goes, or lean back and hold the handles. Knee joint lined up with the machine's pivot, shin pad just above the ankles",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 0–2",
    tempo: "Extend smoothly, squeeze the quads at the top for a beat, lower over 2–3 seconds",
    rest: "90–120 sec",
    cues: [
      "Replaces Monday's light leg press: it grows the outer quads as well and the rectus femoris far more, with less fatigue",
      "Leaning back stretches the rectus femoris, the quad head the leg press barely grows",
      "Full range you can own; don't let the stack crash at the bottom",
      "Same machine as Saturday, so log it under the same name"
    ],
    muscle: "Legs" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=4ZDm5EbiFI8",
  },

  legCurlMon: {
    name: "Leg Curl Machine",
    clip: "seated-leg-curl",
    target: "Hamstrings",
    secondaryMuscles: [],
    machine: "Seated Leg Curl Machine",
    altMachine: "Lying Leg Curl Machine",
    setup: "Use the seated machine. Line the knee joints up with its pivot, thigh pad clamped tight, sit tall so the hamstrings start stretched",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 1–2",
    tempo: "Curl hard, squeeze at full contraction, control the return — never let the weight drop",
    rest: "90–120 sec",
    cues: [
      "The first of three hamstring sessions a week: three sets here, four on Wednesday, three on Saturday",
      "Stop 1–2 reps short of failure so Wednesday's four sets stay good",
      "Feet flexed toward the shins",
      "Hips stay down; don't let the lower back lift off the pad"
    ],
    muscle: "Legs" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=Orxowest56U",
  },

  // ── Wednesday · Upper Body + Hamstrings ──
  inclineChestPressWed: {
    name: "Low-Incline Dumbbell Press",
    clip: "dumbbell-incline-bench-press",
    target: "Upper Chest",
    secondaryMuscles: ["Front Delts", "Triceps"],
    machine: "Dumbbell + Adjustable Bench",
    setup: "Same 30° incline as Monday. Shoulder blades locked into the pad, chest puffed out",
    sets: 4,
    reps: "8–12",
    intensity: "RIR 1–2",
    tempo: "Controlled lowering, strong press up",
    rest: "2–3 min",
    cues: [
      "Upper chest's second weekly session — quality reps, not a second heavy day",
      "Stay in the 8–12 range with good control",
      "Same depth and elbow path as Monday",
      "Stop with 1–2 reps in reserve"
    ],
    muscle: "Chest" as Muscle,
    weight: "20–22 KG / dumbbell",
    video: "https://www.youtube.com/watch?v=U_N0Pjohh9I",
  },
  seatedRowMachineWed: {
    name: "Seated Row Machine",
    clip: "machine-neutral-row",
    target: "Upper Back",
    secondaryMuscles: ["Lats", "Biceps"],
    machine: "Seated Row Machine",
    altMachine: "Seated Cable Row",
    setup: "Chest against the pad, feet planted, full stretch at the front of every rep",
    sets: 3,
    reps: "8–12",
    intensity: "RIR 1–2",
    tempo: "Row with the elbows, squeeze a beat, return under control to a full stretch",
    rest: "2–3 min",
    cues: [
      "Back thickness work — the main driver alongside Friday",
      "Controlled range of motion; no momentum",
      "Torso stays stable, elbows drive back",
      "The week's only machine row now that Monday pulls vertically, so keep it heavy and clean"
    ],
    muscle: "Back" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=TeFo51Q_Nsc",
  },
  cableLateralRaiseWed: {
    name: "Cable Lateral Raise",
    clip: "cable-low-single-arm-lateral-raise",
    demoNote: "Shows the cable in front of the body; run it behind your thigh, as described below",
    target: "Side Delts",
    secondaryMuscles: [],
    machine: "Cable Crossover (single low pulley)",
    altMachine: "Machine Lateral Raise",
    setup: "Set one pulley at the lowest notch. Stand side-on, reach across your body with the far hand and grab the cable behind your thigh",
    sets: 3,
    reps: "12–20",
    intensity: "RIR 0–2",
    tempo: "Raise to shoulder height, pause at the top, then resist all the way down for 2–3 seconds",
    rest: "90–120 sec",
    cues: [
      "Lateral delts' midweek session — replaces the shoulder press, since the incline pressing already trains the front delts",
      "Cables keep tension on the delt at the bottom, where dumbbells go slack",
      "Lead with the elbow, pinky slightly high",
      "Cheap to recover from, so take them close to failure"
    ],
    muscle: "Shoulders" as Muscle,
    weight: "9 KG",
    video: "https://www.youtube.com/watch?v=Z5FA9aq3L6A",
  },
  preacherCurl: {
    name: "Preacher Curl",
    clip: "machine-preacher-curl",
    target: "Biceps",
    secondaryMuscles: ["Forearms"],
    machine: "Machine Preacher Curl",
    altMachine: "Preacher Bench + EZ Bar",
    setup: "Sit upright with the backs of the arms flat on the pad, armpits into the top of it. Start every rep from a full stretch",
    sets: 3,
    reps: "8–12",
    intensity: "RIR 0–2",
    tempo: "Curl with constant tension, squeeze at the top, lower under control to a full stretch",
    rest: "90–120 sec",
    cues: [
      "Long-length biceps work to go with the cable curls",
      "Arms glued to the pad; the pad is what removes the cheating",
      "Full controlled range of motion on every rep",
      "Keep the tempo slow enough to keep the tension honest"
    ],
    muscle: "Biceps" as Muscle,
    weight: "25–30 KG",
    video: "https://www.youtube.com/watch?v=Ja6ZlIDONac",
  },
  reversePecDeck: {
    name: "Reverse Pec Deck",
    clip: "reverse-pec-deck",
    target: "Rear Delts",
    secondaryMuscles: ["Upper Back", "Rhomboids"],
    machine: "Reverse Pec Deck Machine",
    altMachine: "Cable Rear Delt Fly",
    setup: "Chest against the pad, handles at shoulder height, elbows high and slightly bent",
    sets: 2,
    reps: "12–20",
    intensity: "RIR 0–2",
    tempo: "Sweep the elbows wide and back, squeeze a beat, return under control",
    rest: "90–120 sec",
    cues: [
      "Rear delts twice a week, Wednesday and Friday — four sets total",
      "Chest stays on the pad, no torso rotation",
      "Sweep wide to the walls, don't row toward the hips",
      "Light load, hard squeeze"
    ],
    muscle: "Shoulders" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=dC7jhEk-29A",
  },
  legCurlWed: {
    name: "Leg Curl Machine",
    clip: "seated-leg-curl",
    target: "Hamstrings",
    secondaryMuscles: [],
    machine: "Seated Leg Curl Machine",
    altMachine: "Lying Leg Curl Machine",
    setup: "Use the seated machine. Line the knee joints up with its pivot, thigh pad clamped tight, sit tall so the hamstrings start stretched",
    sets: 4,
    reps: "10–15",
    intensity: "RIR 1–2",
    tempo: "Curl hard, squeeze at full contraction, control the return — never let the weight drop",
    rest: "90–120 sec",
    cues: [
      "The second of three hamstring sessions, and the one with the most sets",
      "Control the return instead of letting the stack fall",
      "Feet flexed toward the shins",
      "Hips stay down; don't let the lower back lift off the pad"
    ],
    muscle: "Legs" as Muscle,
    weight: "50 KG",
    note: "Seated, not lying: sitting stretches the hamstrings at the hip, and seated curls grew them about 14% versus 9% for lying curls in an MRI study. Use the lying machine only if the seated one is taken. Leg extensions are not a substitute.",
    video: "https://www.youtube.com/watch?v=Orxowest56U",
  },

  // ── Friday · Heavy Back + Delts (trainer) ──
  neutralGripLatPulldown: {
    name: "Neutral-Grip Lat Pulldown",
    clip: "neutral-grip-lat-pulldown",
    target: "Lats",
    secondaryMuscles: ["Biceps", "Upper Back"],
    machine: "Lat Pulldown Machine (neutral-grip handle)",
    altMachine: "Wide-Grip Lat Pulldown",
    setup: "Sit upright, thigh pad locked down. Neutral grip at roughly shoulder width, chest up before the first rep",
    sets: 3,
    reps: "6–10",
    intensity: "RIR 1–2",
    tempo: "Drive the elbows down and back, return under control to a full overhead stretch",
    rest: "3–5 min",
    cues: [
      "Heavy vertical pull of the week; Monday's wide-grip pulldown is the lighter one",
      "Lead with the elbows, don't pull with the hands",
      "Full stretch at the top of every rep",
      "Coordinate the load with your trainer; don't take every heavy set to failure"
    ],
    muscle: "Back" as Muscle,
    weight: "55–60 KG",
    video: "https://www.youtube.com/watch?v=KgZqDuNx7rI",
  },
  seatedCableRow: {
    name: "Seated Cable Row",
    clip: "machine-seated-cable-row",
    target: "Upper Back",
    secondaryMuscles: ["Lats", "Rhomboids"],
    machine: "Seated Cable Row",
    altMachine: "Seated Row Machine",
    setup: "Sit upright with a slight knee bend, chest tall, feet braced. Arms straighten fully at the front of each rep — stretch from the shoulder blades, not by rounding the lower back",
    sets: 3,
    reps: "8–12",
    intensity: "RIR 1–2",
    tempo: "Row to the lower ribs, squeeze the shoulder blades a beat, return under control to a full stretch",
    rest: "2–3 min",
    cues: [
      "Second heavy movement of the day — treat it like a main lift",
      "Bring the elbows back while the torso stays stable",
      "Squeeze the shoulder blades together at the top of every rep",
      "Take the full 2–3 minutes between sets"
    ],
    muscle: "Back" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=LyZH4UGdDTc",
  },
  cablePullover: {
    name: "Cable Pullover",
    clip: "cable-rope-pullover",
    target: "Lats",
    secondaryMuscles: ["Triceps", "Rear Delts"],
    machine: "Cable Machine (high pulley, rope or straight bar)",
    altMachine: "Machine Pullover",
    setup: "Set the pulley at the top. Step back a pace, hinge forward slightly, arms reaching up and out in front with a soft, fixed elbow bend",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 0–2",
    tempo: "Sweep the handle down in an arc to your thighs, squeeze a beat, return over 2–3 seconds to a full overhead stretch",
    rest: "90–120 sec",
    cues: [
      "Lat work without the biceps: your arms already train 5 days a week, so this gives the elbows a break",
      "Arms stay nearly straight — if the elbows bend, it turns into a pushdown",
      "Let the cable pull your arms all the way up into a full lat stretch on every rep",
      "Ribs down; don't swing the torso to move the weight"
    ],
    muscle: "Back" as Muscle,
    weight: "To be determined",
    video: "https://www.youtube.com/watch?v=0RbPsrFfP0c",
  },
  dumbbellLateralRaiseFri: {
    name: "Dumbbell Lateral Raise",
    clip: "dumbbell-lateral-raise",
    target: "Side Delts",
    secondaryMuscles: [],
    machine: "Dumbbells",
    altMachine: "Cable Lateral Raise",
    setup: "Stand tall, dumbbells at your sides, slight fixed elbow bend, shoulders down",
    sets: 3,
    reps: "12–20",
    intensity: "RIR 0–2",
    tempo: "Raise to shoulder height, brief pause, lower under control",
    rest: "90 sec",
    cues: [
      "Lateral delts' third weekly session — nine sets across Mon, Wed and Fri is what builds the width",
      "Strict form even when the back work has drained you",
      "No swinging, no shrugging",
      "Drop the weight rather than letting the technique go"
    ],
    muscle: "Shoulders" as Muscle,
    weight: "12.5 KG / hand",
    video: "https://www.youtube.com/watch?v=Kl3LEzQ5Zqs",
  },

  // ── Saturday · Legs (trainer) ──
  legPressHighFeet: {
    name: "45-Degree Leg Press — High Foot Placement",
    clip: "machine-leg-press",
    demoNote: "Shows a middle foot position; put your feet high on the platform for this one",
    target: "Quads & Glutes",
    secondaryMuscles: ["Hamstrings", "Adductors"],
    machine: "45-Degree Leg Press",
    setup: "Feet high on the platform, shoulder-width. More hip bend and less knee travel — stop the depth before the lower back curls off the pad",
    sets: 2,
    reps: "6–8",
    intensity: "RIR 1–2",
    tempo: "Lower over 2–3 seconds to a controlled depth, press out through the whole foot — no bouncing at the bottom",
    rest: "2–3 min",
    cues: [
      "Opening heavy compound — run it first while you're fresh",
      "Heels stay down; push through the whole foot",
      "Adjust the load if the higher foot position changes your depth or technique",
      "1–2 reps in reserve; no ego sets on the stack"
    ],
    muscle: "Legs" as Muscle,
    weight: "340 KG",
    video: "https://www.youtube.com/watch?v=K5n2vg3oZa4",
  },
  legPressLowFeet: {
    name: "45-Degree Leg Press — Medium/Low Foot Placement",
    clip: "machine-leg-press",
    demoNote: "Shows a middle foot position; put your feet lower on the platform for this one",
    target: "Quads",
    secondaryMuscles: ["Glutes"],
    machine: "45-Degree Leg Press",
    altMachine: "Hack Squat",
    setup: "Feet mid-to-low on the platform, shoulder-width. The knees travel further forward — heels stay down, knees track over the toes",
    sets: 2,
    reps: "6–8",
    intensity: "RIR 1–2",
    tempo: "Lower over 2–3 seconds, press out smoothly to a consistent depth",
    rest: "2–3 min",
    cues: [
      "Quad-focused sets straight after the high-foot work",
      "Only go as deep as you can without the heels lifting or the lower back rounding",
      "Same depth every rep so the load means something week to week",
      "Adjust the load if the foot change alters your range of motion"
    ],
    muscle: "Legs" as Muscle,
    weight: "300 KG",
    video: "https://www.youtube.com/watch?v=K5n2vg3oZa4",
  },
  legCurl: {
    name: "Leg Curl Machine",
    clip: "seated-leg-curl",
    target: "Hamstrings",
    secondaryMuscles: [],
    machine: "Seated Leg Curl Machine",
    altMachine: "Lying Leg Curl Machine",
    setup: "Seated if your trainer agrees. Line the knee joints up with the machine's pivot, thigh pad clamped tight",
    sets: 3,
    reps: "8–12",
    intensity: "RIR 0–2",
    tempo: "Curl hard, squeeze at full contraction, lower over 2–3 seconds",
    rest: "90–120 sec",
    cues: [
      "The heaviest of the three weekly hamstring sessions",
      "Feet flexed toward the shins",
      "Hips stay down; don't let the lower back lift off the pad",
      "Balances the quad-dominant pressing and protects the knees"
    ],
    muscle: "Legs" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=Orxowest56U",
  },
  legExtension: {
    name: "Leg Extension Machine",
    clip: "machine-leg-extension",
    demoNote: "Recline the backrest further than shown, as described below",
    target: "Quads",
    secondaryMuscles: [],
    machine: "Leg Extension Machine",
    setup: "Recline the backrest as far as it goes, or lean back and hold the handles. Knee joint lined up with the machine's pivot, shin pad just above the ankles",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 0–2",
    tempo: "Extend smoothly, squeeze the quads at the top for a beat, lower over 2–3 seconds",
    rest: "90–120 sec",
    cues: [
      "Leaning back stretches the rectus femoris, the quad head the leg press barely grows",
      "Use a full range you can own comfortably; don't force the deepest knee bend",
      "Squeeze hard at the top rather than chasing the stack",
      "Start conservative and log the load you settle on"
    ],
    muscle: "Legs" as Muscle,
    weight: "50 KG",
    video: "https://www.youtube.com/watch?v=4ZDm5EbiFI8",
  },
  legPressCalfRaise: {
    name: "Leg Press Calf Raise",
    clip: "calf-press",
    target: "Calves",
    secondaryMuscles: [],
    machine: "45-Degree Leg Press",
    altMachine: "Smith Machine Standing Calf Raise",
    setup: "Press the sled up and release it, then slide down so only the balls of your feet are on the bottom edge of the platform, heels hanging off. Knees straight but not locked, safety handles within reach",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 0–2",
    tempo: "Push through the balls of the feet to a full squeeze, lower over 2–3 seconds into a deep heel stretch, pause a beat at the bottom",
    rest: "90–120 sec",
    cues: [
      "Same machine as the leg press — easier to set up than the Smith, and the back stays supported",
      "Feet planted on the edge; if they start to slide, re-set before the next rep — the sled is heavy",
      "Knees stay straight; only the ankles move, the quads don't help",
      "Pause in the stretch at the bottom — calves need the stretch more than the load",
      "Three times a week now (Tuesday, Thursday and Saturday), 9 sets in all: 12 sets a week grew calves more than 6 in a trial"
    ],
    muscle: "Legs" as Muscle,
    weight: "300 KG",
  },
  inclineCableFlyThu: {
    name: "Low-to-High Cable Fly",
    clip: "cable-low-to-high-fly",
    target: "Upper Chest",
    secondaryMuscles: ["Front Delts"],
    machine: "Cable Crossover (both pulleys set low)",
    altMachine: "Incline Dumbbell Fly",
    setup: "Set both pulleys at the lowest notch. Stand in a split stance dead centre, arms out wide and low with a soft fixed elbow bend",
    sets: 4,
    reps: "12–15",
    intensity: "RIR 0–2",
    tempo: "Sweep both hands up and inward to chin height, squeeze a beat, lower over 2–3 seconds into a stretch",
    rest: "90–120 sec",
    cues: [
      "Upper chest's third session of the week — the low-to-high arc lines up with the upper-chest fibres",
      "4 sets: a fly grew the chest as well as a press in trained lifters, so this counts fully",
      "First in Thursday's short session, while you're fresh — it's the only chest work that day",
      "Finish with the hands together at chin height, not at the hips",
      "Light weight, constant cable tension — never let the stack rest"
    ],
    muscle: "Chest" as Muscle,
    weight: "~10 KG / side (estimate)",
    video: "https://www.youtube.com/watch?v=eQ_NBB6OBH4",
  },

  // ── Arms & Delts, 5 days a week (4-week block) ──
  // 3 sets each of side delts, biceps and triceps Monday to Friday: at the end of
  // Mon / Wed / Fri, a short session on Tuesday, and with the chest fly on Thursday.
  armsLateralRaise: {
    name: "Dumbbell Lateral Raise",
    clip: "dumbbell-lateral-raise",
    target: "Side Delts",
    secondaryMuscles: [],
    machine: "Dumbbells",
    altMachine: "Cable Lateral Raise",
    setup: "Stand tall, dumbbells at your sides, slight fixed elbow bend, shoulders down",
    sets: 3,
    reps: "12–20",
    intensity: "RIR 1–2",
    tempo: "Raise to shoulder height, brief pause, lower over 2–3 seconds",
    rest: "90–120 sec",
    cues: [
      "Side delts 5 days a week — stop 1–2 reps short of failure so the next session's sets stay good",
      "Lighter than Monday and Friday is fine; strict reps are the point",
      "Lead with the elbows, no swinging or shrugging",
      "Any pinch in the front of the shoulder: lighten it, or switch to the cable version"
    ],
    muscle: "Shoulders" as Muscle,
    weight: "12.5 KG / hand",
    video: "https://www.youtube.com/watch?v=Kl3LEzQ5Zqs",
  },
  cableCurl: {
    name: "Cable Curl",
    clip: "cable-bar-curl",
    target: "Biceps",
    secondaryMuscles: ["Forearms"],
    machine: "Cable Machine (low pulley, straight or EZ bar)",
    altMachine: "Dumbbell Curl",
    setup: "Stand a step back from a low pulley, elbows pinned at your sides, start from straight arms",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 1–2",
    tempo: "Curl up, squeeze a beat, lower over 2–3 seconds to straight arms",
    rest: "90–120 sec",
    cues: [
      "Biceps 5 days a week — stop 1–2 reps short of failure",
      "Elbows stay at your sides; no hip drive",
      "Full stretch at the bottom of every rep",
      "Sore elbows are the signal to back off, not to push through"
    ],
    muscle: "Biceps" as Muscle,
    weight: "30 KG",
    video: "https://www.youtube.com/watch?v=CrbTqNOlFgE",
  },
  armsOverheadExtension: {
    name: "Overhead Cable Triceps Extension",
    clip: "cable-rope-overhead-tricep-extension",
    demoNote: "Shows the pulley at head height; set it low behind you, as described below",
    target: "Triceps",
    secondaryMuscles: [],
    machine: "Cable Machine (rope, pulley set low behind you)",
    altMachine: "Cable Triceps Pushdown",
    setup: "Face away from the pulley, rope over your head, elbows pointing forward and up. Split stance, slight forward lean",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 1–2",
    tempo: "Extend to straight arms, then lower until the elbows are fully bent behind your head — that stretch is the point",
    rest: "90–120 sec",
    cues: [
      "Overhead grew the triceps about 40% more than arm-at-your-side work in an MRI study",
      "Stop 1–2 reps short of failure on Tuesday and Thursday",
      "Elbows stay pointing forward; only the forearms move",
      "Sore elbows are the signal to back off — swap back to the pushdown for a week"
    ],
    muscle: "Triceps" as Muscle,
    weight: "14 KG",
    video: "https://www.youtube.com/watch?v=YdB1HMCG2yc",
  },
  tricepsPushdown: {
    name: "Cable Triceps Pushdown",
    clip: "cable-rope-pushdown",
    target: "Triceps",
    secondaryMuscles: [],
    machine: "Cable Machine (high pulley, rope or bar)",
    altMachine: "Overhead Dumbbell Triceps Extension",
    setup: "Stand close to a high pulley, elbows tucked at your sides, slight forward lean",
    sets: 3,
    reps: "10–15",
    intensity: "RIR 1–2",
    tempo: "Press down to locked elbows, squeeze a beat, return over 2–3 seconds",
    rest: "90–120 sec",
    cues: [
      "Wednesday only — the overhead extension covers the other four triceps days",
      "Only the forearms move; elbows stay pinned",
      "Full lockout at the bottom of every rep",
      "Sore elbows are the signal to back off, not to push through"
    ],
    muscle: "Triceps" as Muscle,
    weight: "14 KG",
    video: "https://www.youtube.com/watch?v=1FjkhpZsaxc",
  },
} as const

// ─── Workout Programs ────────────────────────────────────────────────────────
// The first `warmup` exercises of each day render inside a collapsed warm-up block.

const warmupUpper = [
  exercises.thoracicOpener,
  exercises.shoulderMobility,
] as const

/** Shoulder/scapular mobility only (Thursday and Friday) — the ramp-up sets do the rest. */
const warmupFriday = [
  exercises.shoulderMobility,
] as const

const warmupLower = [
  exercises.hipFlexorStretch,
  exercises.lowerBackStretch,
  exercises.gluteBridge,
  exercises.deadBug,
] as const

/** Tuesday's arms & delts block; the calf raises follow it. */
const armsBlock = [
  exercises.armsLateralRaise,
  exercises.cableCurl,
  exercises.armsOverheadExtension,
] as const

/** Tuesday and Thursday: the same calf raise, stopped short of failure like everything else on those days. */
const calfRaiseMidweek = { ...exercises.legPressCalfRaise, intensity: "RIR 1–2" } as const

export type DayKey = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"

export type DayProgram = {
  eyebrow: string
  title: string
  /** The day's comic ink (see INK). */
  color: string
  /** Warm-up drills first, then the working exercises. */
  warmup: readonly Exercise[]
  work: readonly Exercise[]
  warmupLabel?: string
  /** Progressive warm-up sets to run after the mobility work, before set 1. */
  rampUp?: string
  /** Safety constraint shown prominently in both views. */
  safety?: string
  /** Easy cardio done after the lifting, shown in both views. */
  cardio?: string
  /** Rest-day guidance. With no work it replaces the exercise list; with work it sits above it. */
  recovery?: {
    /** Zone 2 duration — omit for a full rest day. */
    duration?: string
    note: string
    /** One-line summary for the text view. Zone 2 days derive theirs from `duration`. */
    short?: string
  }
}

export const dayPrograms: Record<DayKey, DayProgram> = {
  monday: {
    eyebrow: "Monday",
    title: "Chest, Shoulders, Triceps + Light Legs",
    color: INK.green,
    warmup: warmupUpper,
    rampUp: "Then 2–4 progressively heavier warm-up sets on the first main lift.",
    work: [
      exercises.inclineChestPress,
      exercises.pecDeck,
      exercises.latPulldownMon,
      exercises.dumbbellLateralRaiseMon,
      exercises.tricepsPressMachine,
      exercises.legExtensionMon,
      exercises.legCurlMon,
      exercises.cableCurl,
    ],
  },
  tuesday: {
    eyebrow: "Tuesday",
    title: "Arms, Delts & Calves + Recovery",
    color: INK.purple,
    warmup: [],
    work: [...armsBlock, calfRaiseMidweek],
    safety: "On the leg press calf raise, keep the balls of your feet planted on the platform edge and the safety handles within reach.",
    recovery: {
      note: "Only the arms & delts block and three sets of calf raises below, about 30 minutes in all, then the incline walk — everything else rests. Keep every set 1–2 reps short of failure so it doesn't cost Wednesday's session. Then walking, mobility, food and sleep.",
      short: "Arms & delts, then calf raises (~30 min), then the incline walk. Everything else rests.",
    },
    cardio: "20–30 min incline walk on the treadmill: a pace you can still talk at, effort 3–4 out of 10. No holding the rails.",
  },
  wednesday: {
    eyebrow: "Wednesday",
    title: "Upper Body + Hamstrings",
    color: INK.green,
    warmup: warmupUpper,
    rampUp: "Then 2–4 progressively heavier warm-up sets on the first main lift.",
    work: [
      exercises.inclineChestPressWed,
      exercises.seatedRowMachineWed,
      exercises.cableLateralRaiseWed,
      exercises.preacherCurl,
      exercises.reversePecDeck,
      exercises.legCurlWed,
      exercises.tricepsPushdown,
    ],
  },
  thursday: {
    eyebrow: "Thursday",
    title: "Upper Chest, Arms & Delts + Calves",
    color: INK.green,
    warmup: warmupFriday,
    cardio: "20–30 min incline walk on the treadmill: a pace you can still talk at, effort 3–4 out of 10. Keep it easy — Saturday is leg day.",
    safety: "Friday's heavy back session comes next: keep every set 1–2 reps short of failure, especially the curls, so the biceps aren't the weak link on the pulldowns and rows. On the leg press calf raise, keep the balls of your feet planted on the platform edge and the safety handles within reach.",
    work: [
      exercises.inclineCableFlyThu,
      exercises.armsLateralRaise,
      exercises.preacherCurl,
      exercises.armsOverheadExtension,
      calfRaiseMidweek,
    ],
  },
  friday: {
    eyebrow: "Friday · Trainer",
    title: "Heavy Back + Delts",
    color: INK.yellow,
    warmup: warmupFriday,
    rampUp: "Then light warm-up sets of Lat Pulldown and Seated Cable Row before the working sets.",
    work: [
      exercises.neutralGripLatPulldown,
      exercises.seatedCableRow,
      exercises.cablePullover,
      exercises.dumbbellLateralRaiseFri,
      exercises.reversePecDeck,
      exercises.cableCurl,
      exercises.tricepsPressMachine,
    ],
  },
  saturday: {
    eyebrow: "Saturday · Trainer",
    title: "Legs",
    color: INK.yellow,
    warmup: warmupLower,
    safety: "On the leg press calf raise, keep the balls of your feet planted on the platform edge and the safety handles within reach — a foot slipping under 300 KG is the main risk. If a foot-placement change alters your leg press range of motion or technique, adjust the load. Your trainer may reorder exercises for fatigue or equipment — keep the overall volume similar.",
    work: [
      exercises.legPressHighFeet,
      exercises.legPressLowFeet,
      exercises.legCurl,
      exercises.legExtension,
      exercises.legPressCalfRaise,
    ],
  },
  sunday: {
    eyebrow: "Sunday",
    title: "Rest & Recovery",
    color: INK.purple,
    warmup: [],
    work: [],
    recovery: {
      note: "Take the full day off from structured lifting. Prioritise sleep, food, stress management and normal movement. This is recovery time, not a second opportunity to train.",
      short: "Rest. Recovery, sleep, food, and normal daily movement only.",
    },
  },
}

export const dayKeys = Object.keys(dayPrograms) as DayKey[]
