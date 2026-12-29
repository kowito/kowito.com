import type { ReactNode } from "react";
import { hardShadow, ink } from "@/components/comic";
import { cn } from "@/lib/utils";

/** A plain comparison table: the first cell of each row is its heading. Scrolls sideways on phones. */
export function DataTable({
  caption,
  head,
  rows,
  color,
  className,
}: {
  /** Read out by screen readers. */
  caption: string;
  head: ReactNode[];
  rows: { key: string; cells: ReactNode[] }[];
  /** Ink behind the header row. */
  color: string;
  className?: string;
}) {
  return (
    <div className={cn(`overflow-x-auto bg-white ${ink} ${hardShadow}`, className)}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead style={{ backgroundColor: color }}>
          <tr className="border-b-[3px] border-black">
            {head.map((cell, i) => (
              <th key={i} scope="col" className="px-3 py-2.5 align-bottom font-bold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, cells: [first, ...rest] }) => (
            <tr key={key} className="border-b-2 border-black/15 last:border-0">
              <th scope="row" className="min-w-[9rem] px-3 py-2.5 align-top font-bold">
                {first}
              </th>
              {rest.map((cell, i) => (
                <td key={i} className="min-w-[8rem] px-3 py-2.5 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CodeBlock({ children, label }: { children: string; label: string }) {
  return (
    <figure className={`bg-neutral-950 text-white ${ink} ${hardShadow}`}>
      <figcaption className="border-b-2 border-white/20 px-4 py-2 text-xs font-bold text-white/80">{label}</figcaption>
      <pre tabIndex={0} aria-label={label} className="overflow-x-auto p-4 font-mono text-sm leading-relaxed">
        <code>{children}</code>
      </pre>
    </figure>
  );
}
