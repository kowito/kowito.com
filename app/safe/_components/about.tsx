import { INK, SectionTitle, display, hardShadow, ink, tilts } from "@/components/comic";
import { CHAINS } from "@/lib/safe/chains";

const mainnets = CHAINS.filter((c) => !c.chain.testnet).map((c) => c.chain.name);
const testnets = CHAINS.filter((c) => c.chain.testnet).map((c) => c.chain.name);
const names = new Intl.ListFormat("en-GB", { type: "conjunction" });

const questions = [
  {
    q: "How do I open a Safe?",
    a: "Paste its address, or a link copied from the Safe{Wallet} app, and this page finds the network it's on. You can look around without connecting a wallet.",
  },
  {
    q: "Which networks work?",
    a: `${names.format(mainnets)}, plus the ${names.format(testnets)} test network.`,
  },
  {
    q: "How are transactions checked?",
    a: "Your browser works out each transaction's hash itself, then asks the Safe contract for its own answer. If the two don't match, the page tells you to stop.",
  },
  {
    q: "Who holds the money?",
    a: "You do. Funds stay in your Safe contract and your own wallet does the signing. This page never asks for a private key or seed phrase.",
  },
  {
    q: "Is this made by the Safe team?",
    a: "No, it's my own independent app. It's built on Safe's open source kit and uses Safe's transaction service, so proposals also show up in the Safe{Wallet} app.",
  },
];

/** What the app is, in plain words. Rendered on the server, so it's readable before (or without) the app itself. */
export function SafeAbout() {
  return (
    <section className="mt-20 space-y-7">
      <SectionTitle title="What is this?" sub="Free to use" color={INK.cyan} />
      <p className="max-w-3xl text-lg leading-relaxed">
        A free web app for Safe multisig wallets. A Safe is a smart contract wallet that only moves money when enough of its owners approve, for
        example 2 out of 3. Open yours here to see what&apos;s inside, send money, approve what other owners propose, and manage who the owners are.
      </p>
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {questions.map(({ q, a }, i) => (
          <div key={q} className={`bg-white p-4 ${ink} ${hardShadow} ${tilts[i % tilts.length]}`}>
            <dt className={`${display} text-2xl leading-tight`}>{q}</dt>
            <dd className="mt-2 leading-relaxed">{a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
