import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Pitch Deck",
  description: "Private presentation for Anutta Parse Code.",
}

export default function PitchLayout({ children }: { children: React.ReactNode }) {
  return children
}
