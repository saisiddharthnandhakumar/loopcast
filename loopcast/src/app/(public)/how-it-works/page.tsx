import type { Metadata } from "next";
import Link from "next/link";
import { CardDeal, type DealCard } from "@/components/ui/card-deal";

export const metadata: Metadata = {
  title: "How Loopcast works",
  description: "One asset in, approved posts out, tracked leads back: the four steps of the loop.",
};

const TEAL = "#1b6c80";
const INK = "#131416";

/** The four steps, worded from the sample "how it works" article (company.md §1b). */
const STEPS = [
  { step: "Step 1", title: "Read", line: "Paste one article, transcript or report. Proof points are quoted from it, never invented." },
  { step: "Step 2", title: "Route", line: "Audience and platform are picked together, with one line on why, and a reason for every skip." },
  { step: "Step 3", title: "Approve", line: "Native posts with three hooks each. Nothing is scheduled until a person approves it." },
  { step: "Step 4", title: "Track", line: "Short links and one question, “how did you hear about us?”, show which channel brought each lead." },
];

const CARDS: DealCard[] = STEPS.map((s) => ({
  label: `${s.step}, ${s.title}: ${s.line}`,
  content: (
    <div className="h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#131416)] [container-type:size]">
      <div className="flex h-full flex-col justify-between p-[6cqw]">
        <div className="flex items-baseline justify-between gap-[3cqw]">
          <span className="text-[8cqw] leading-none font-semibold tracking-[-0.03em]">{s.title}</span>
          <span className="text-[max(12px,3.2cqw)] text-[var(--deal-mute,#5d6166)]">{s.step}</span>
        </div>
        <span className="max-w-[72%] text-[max(14px,4.2cqw)] leading-[1.32] text-[var(--deal-mute,#5d6166)]">{s.line}</span>
      </div>
    </div>
  ),
}));

export default function HowItWorks() {
  return (
    <main className="bg-white" style={{ color: INK }}>
      <CardDeal cards={CARDS} tint={TEAL} tintInk="#ffffff" radius={16} curl={90} aspect={0.5}>
        {/* Flat ink band; the component's own light shows teal through the gaps once the cards land. */}
        <div className="absolute inset-0" style={{ background: INK }} />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 pb-[6svh] text-center text-white">
          <h1
            className="text-[clamp(1.9rem,6vw,4.5rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-balance"
            style={{
              opacity: "clamp(0, 1 - (var(--p) - 0.01) * 11, 1)",
              translate: "0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)",
              filter: "blur(calc(clamp(0, var(--p) - 0.01, 0.1) * 60px))",
            }}
          >
            <span className="block">One asset in. Tracked leads out.</span>
            <span className="block text-white/60">Scroll through the loop.</span>
          </h1>
        </div>
      </CardDeal>
      <section className="flex min-h-[50svh] flex-col items-center justify-center gap-6 px-5 text-center">
        <p className="max-w-[22ch] text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
          Then it tells you what to post next.
        </p>
        <p className="max-w-[52ch] text-[#5d6166]">
          The rules wait for 50 clicks or 48 hours per channel before recommending anything. Publishing is simulated in the pilot.
        </p>
        <Link href="/" className="btn primary">
          Open the studio
        </Link>
      </section>
    </main>
  );
}
