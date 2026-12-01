import { Container } from "@/components/ui/Container";

const SPECS = [
  ["11", "configurable layers"],
  ["35", "hand-picked parts"],
  ["84", "hot-swap sockets"],
  ["48 h", "assembly and sound test"],
];

export function SpecStrip() {
  return (
    <section className="border-b border-line">
      <Container className="grid grid-cols-2 md:grid-cols-4">
        {SPECS.map(([value, label], i) => (
          <div key={label} className={`py-8 ${i > 0 ? "md:border-l md:border-line md:pl-8" : ""}`}>
            <p className="text-4xl font-extralight tracking-tight">{value}</p>
            <p className="mt-1 text-sm text-ink-3">{label}</p>
          </div>
        ))}
      </Container>
    </section>
  );
}
