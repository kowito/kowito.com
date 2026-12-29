import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle, SiteHeader } from "@/components/comic";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbs, safeApp } from "@/lib/structured-data";
import { SafeAbout } from "./_components/about";
import { SafeApp } from "./_components/safe-app";
import { WhenNoSafeOpen } from "./_components/when-no-safe-open";

export const metadata: Metadata = {
  title: "Safe Multisig Wallet App",
  description:
    "A simple way to use a Safe multisig wallet: see balances, send money and approve transactions, with every transaction double-checked in your browser.",
  alternates: {
    canonical: "/safe",
  },
};

export default function SafePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <JsonLd graph={[safeApp, breadcrumbs({ name: "Safe", path: "/safe" })]} />
      <SiteHeader className="max-w-5xl" />

      <main className="container mx-auto max-w-5xl flex-1 px-4 pb-20">
        {/* The app reads ?safe=… from the URL, which only exists in the browser. */}
        <Suspense fallback={<PageTitle kicker="Multisig wallet" title="Safe" compact />}>
          <SafeApp />
        </Suspense>
        {/* As the fallback too, so it's in the page's HTML and not only added by the browser. */}
        <Suspense fallback={<SafeAbout />}>
          <WhenNoSafeOpen>
            <SafeAbout />
          </WhenNoSafeOpen>
        </Suspense>
      </main>

      <SiteFooter className="max-w-5xl px-4" />
    </div>
  );
}
