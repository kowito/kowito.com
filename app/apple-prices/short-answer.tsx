import { INK, SectionTitle } from "@/components/comic";
import { Reveal } from "@/components/comic-motion";
import { DataTable } from "@/components/doc-blocks";
import { priceDate, THAI_VAT_PERCENT, variantName, type Variant } from "./data";
import { baht, baseModels, cheapestAbroad, percent, specChips, thai, thbPrice, type Mode } from "./pricing";

const names = new Intl.ListFormat("en-GB", { type: "conjunction" });

const spec = (v: Variant) => specChips(v, {}).slice(0, 2).join(", ");

const cheaperAbroad = (mode: Mode) => baseModels.filter((v) => cheapestAbroad(v, mode)!.diff < 0);

function BestPrice({ v, mode }: { v: Variant; mode: Mode }) {
  const { country, thb, diff } = cheapestAbroad(v, mode)!;
  return (
    <>
      <span className="block whitespace-nowrap font-bold tabular-nums">
        {baht(thb)} <span className="font-normal">({percent(diff)})</span>
      </span>
      <span className="block text-xs text-black/70">
        {country.flag} {country.short}
      </span>
    </>
  );
}

/** The question people arrive with, answered in words and one table. Everything is worked out from prices.json. */
export function ShortAnswer({ formatDate }: { formatDate: (iso: string) => string }) {
  const total = baseModels.length;
  const onShelf = cheaperAbroad("shelf").length;
  const declared = cheaperAbroad("landed");
  const example = baseModels[0];
  const [shelf, refund, landed] = (["shelf", "refund", "landed"] as const).map((mode) => cheapestAbroad(example, mode)!);

  return (
    <section className="mt-20 space-y-6">
      <Reveal>
        <SectionTitle title="Is Apple cheaper abroad?" sub="Base models, in baht." color={INK.green} />
      </Reveal>
      <div className="max-w-3xl space-y-3 leading-relaxed">
        <p>
          As of <time dateTime={priceDate}>{formatDate(priceDate)}</time>, {onShelf === total ? `all ${total}` : `${onShelf} of ${total}`} base
          models below have a lower shelf price somewhere outside Thailand. Declare them at Thai customs and pay the {THAI_VAT_PERCENT}% VAT, and{" "}
          {declared.length === 0
            ? "none of them is still cheaper than buying at home."
            : `${declared.length === total ? "all" : `only ${declared.length}`} of them ${declared.length === 1 ? "is" : "are"} still cheaper than buying at home: ${names.format(declared.map(variantName))}.`}
        </p>
        <p>
          Take the {variantName(example)} ({spec(example)}), {baht(thbPrice(example, {}, thai, "shelf")!)} in Thailand. The lowest shelf price abroad
          is {baht(shelf.thb)} in {shelf.country.name}. Counting tourist refunds, it&apos;s {baht(refund.thb)} in {refund.country.name}. With Thai VAT
          declared, the best you can do abroad is {baht(landed.thb)}.
        </p>
      </div>
      <DataTable
        caption={`Cheapest place outside Thailand to buy each base Apple model, prices as of ${formatDate(priceDate)}`}
        color={INK.green}
        head={["Base model", "Thailand", "Lowest shelf price abroad", "After tourist refund", `With ${THAI_VAT_PERCENT}% Thai VAT declared`]}
        rows={baseModels.map((v) => ({
          key: v.id,
          cells: [
            <span key="name">
              {variantName(v)}
              <span className="block text-xs font-normal text-black/70">{spec(v)}</span>
            </span>,
            <span key="home" className="font-bold tabular-nums">
              {baht(thbPrice(v, {}, thai, "shelf")!)}
            </span>,
            <BestPrice key="shelf" v={v} mode="shelf" />,
            <BestPrice key="refund" v={v} mode="refund" />,
            <BestPrice key="landed" v={v} mode="landed" />,
          ],
        }))}
      />
    </section>
  );
}
