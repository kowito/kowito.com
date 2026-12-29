/** Structured data for search and answer engines; the pieces live in lib/structured-data.ts. */
export function JsonLd({ graph }: { graph: object[] }) {
  // Escaping "<" keeps any text in the data from closing the script tag.
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
