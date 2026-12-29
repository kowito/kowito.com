"use client";

import { useSearchParams } from "next/navigation";

/** Hides its children while a Safe is open (?safe=…). */
export function WhenNoSafeOpen({ children }: { children: React.ReactNode }) {
  return useSearchParams().get("safe") ? null : children;
}
