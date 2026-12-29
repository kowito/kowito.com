import { CHAINS } from "@/lib/safe/chains";

/*
 * schema.org descriptions of the person, projects and pages, for search and answer engines.
 * Everything here must also be true of, and visible on, the page that prints it.
 */

export const siteUrl = "https://kowito.com";

const personRef = { "@id": `${siteUrl}/#person` };

export const person = {
  "@type": "Person",
  ...personRef,
  name: "Kowit C.",
  alternateName: "Kowito",
  url: siteUrl,
  jobTitle: "Software Engineer",
  description:
    "Software engineer in Bangkok, Thailand, with 30 years of experience building web apps, open source tools and blockchain products.",
  homeLocation: { "@type": "City", name: "Bangkok", containedInPlace: { "@type": "Country", name: "Thailand" } },
  knowsAbout: ["TypeScript", "Rust", "Solidity", "Python", "React", "Next.js", "Smart contracts"],
  sameAs: ["https://github.com/kowito", "https://twitter.com/kowito", "https://crates.io/users/kowito"],
};

export const website = {
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: "Kowit C.",
  alternateName: "kowito.com",
  url: siteUrl,
  inLanguage: "en",
  publisher: personRef,
};

type Project = {
  name: string;
  description: string;
  repo: string;
  language: string;
  /** Its page on this site. */
  path: string;
  /** Package registry pages and other official links. */
  sameAs: string[];
};

export const projects = {
  chopin: {
    name: "Chopin",
    description: "An open source web framework for Rust, with its own HTTP engine, PostgreSQL driver, ORM, auth and command-line tool.",
    repo: "https://github.com/kowito/chopin",
    language: "Rust",
    path: "/opensource/chopin",
    sameAs: ["https://crates.io/crates/chopin-core"],
  },
  "kowito-json": {
    name: "kowito-json",
    description: "A SIMD-accelerated JSON parser and serializer for Rust.",
    repo: "https://github.com/kowito/kowito-json",
    language: "Rust",
    path: "/opensource#kowito-json",
    sameAs: ["https://crates.io/crates/kowito-json"],
  },
  "chopin-pg": {
    name: "chopin-pg",
    description: "A synchronous, non-blocking PostgreSQL driver for Rust, built for thread-per-core servers.",
    repo: "https://github.com/kowito/chopin",
    language: "Rust",
    path: "/opensource#chopin-pg",
    sameAs: ["https://crates.io/crates/chopin-pg"],
  },
  astroneum: {
    name: "Astroneum",
    description: "An open source financial charting library for React, with indicators, drawing tools and live datafeeds.",
    repo: "https://github.com/kowito/astroneum",
    language: "TypeScript",
    path: "/opensource/astroneum",
    sameAs: ["https://www.npmjs.com/package/astroneum", "https://kowito.github.io/astroneum/"],
  },
} satisfies Record<string, Project>;

export function softwareSourceCode({ name, description, repo, language, path, sameAs }: Project) {
  return {
    "@type": "SoftwareSourceCode",
    "@id": `${siteUrl}${path}${path.includes("#") ? "" : "#software"}`,
    name,
    description,
    url: `${siteUrl}${path}`,
    codeRepository: repo,
    programmingLanguage: language,
    license: "https://opensource.org/license/mit",
    author: personRef,
    sameAs,
  };
}

/** The trail to a page, home first. */
export function breadcrumbs(...trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...trail].map(({ name, path }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${siteUrl}${path}`,
    })),
  };
}

export const safeApp = {
  "@type": "WebApplication",
  "@id": `${siteUrl}/safe#app`,
  name: "Safe multisig wallet app by Kowit C.",
  description: "A web app for Safe multisig wallets: see balances, send money and approve transactions.",
  url: `${siteUrl}/safe`,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any, in a web browser",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  featureList: [
    "See a Safe's balances, owners and transaction history",
    "Send money and approve or complete transactions",
    "Re-hashes every transaction in the browser and checks it against the Safe contract",
    `Works on ${CHAINS.map((c) => c.chain.name).join(", ")}`,
  ],
  author: personRef,
};

export function priceDataset(date: string, countryNames: string[]) {
  return {
    "@type": "Dataset",
    "@id": `${siteUrl}/apple-prices#dataset`,
    name: "Apple prices in Asia",
    description:
      "List prices for MacBook Pro, Mac mini and iPhone configurations on Apple's own online stores, tax included, in local currency and Thai baht.",
    url: `${siteUrl}/apple-prices`,
    dateModified: date,
    temporalCoverage: date,
    spatialCoverage: countryNames.map((name) => ({ "@type": "Country", name })),
    variableMeasured: ["Apple list price in local currency", "Price in Thai baht", "Difference from the Thai price"],
    keywords: ["Apple", "MacBook Pro", "Mac mini", "iPhone", "price comparison", "Thailand"],
    isAccessibleForFree: true,
    creator: personRef,
  };
}
