import type { Metadata } from "next"

/**
 * Open Graph fields every page shares. Title and description are left out on purpose: Next.js then
 * fills them from the page's own metadata. "./" resolves to the page being rendered.
 *
 * A page that sets its own `openGraph` replaces this object whole, so it should spread this one in.
 */
export const openGraph = {
  type: "website",
  url: "./",
  siteName: "kowito.com",
  locale: "en_US",
} satisfies Metadata["openGraph"]
