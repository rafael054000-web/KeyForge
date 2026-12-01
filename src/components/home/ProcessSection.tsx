import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

const STEPS = [
  { title: "Choose a base", body: "Start from a signature build or a blank 75% chassis." },
  { title: "Tune every layer", body: "Swap keycaps, switches, plate, PCB, foams and gaskets in 3D." },
  { title: "Built and sound-tested", body: "We assemble, lube and record a sound test before it ships." },
];

export function ProcessSection() {
  return (
    <section className="border-t border-line bg-paper-2/60 py-24">
      <Container>
        <Eyebrow>How it works</Eyebrow>
        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="bg-paper p-8">
              <span className="font-mono text-xs text-accent-strong">Step {i + 1}</span>
              <h3 className="mt-6 text-2xl font-extralight tracking-tight">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-3">{step.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
