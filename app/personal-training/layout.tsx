import type { Metadata } from "next"

export const metadata: Metadata = {
  // The template is repeated so the training log below keeps the site's suffix.
  title: { default: "Personal Training", template: "%s | Kowit C." },
  description: "A weekly hypertrophy program: every exercise with its sets, reps, tempo, rest and coaching cues.",
}

export default function PersonalTrainingLayout({ children }: { children: React.ReactNode }) {
  return children
}
