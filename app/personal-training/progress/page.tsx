import type { Metadata } from "next"
import { SiteHeader } from "@/components/comic"
import { SiteFooter } from "@/components/site-footer"
import { ProgressApp } from "./_components/progress-app"

export const metadata: Metadata = {
  title: "Training Log",
  description: "A private, set-by-set log of the 4-day training program.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/personal-training/progress" },
}

export default function ProgressPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <SiteHeader className="max-w-2xl" back={{ href: "/personal-training", label: "Program" }} />
      <main className="container mx-auto max-w-2xl flex-1 px-4 pb-24">
        <ProgressApp />
      </main>
      <SiteFooter className="max-w-2xl px-4" />
    </div>
  )
}
