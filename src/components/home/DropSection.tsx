"use client";

import { Bell, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";

const DROP_DATE = new Date("2027-01-15T15:00:00Z").getTime();
const STORAGE_KEY = "keyforge:drop-notify";

function useCountdown(target: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;
  const s = Math.max(0, Math.floor((target - now) / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export function DropSection() {
  const time = useCountdown(DROP_DATE);
  const [notified, setNotified] = useState(false);

  useEffect(() => setNotified(localStorage.getItem(STORAGE_KEY) === "1"), []);

  const toggle = () => {
    const next = !notified;
    setNotified(next);
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  };

  return (
    <section className="border-t border-line py-24">
      <Container>
        <div className="grid items-center gap-10 overflow-hidden rounded-2xl border border-line bg-surface/60 p-8 md:grid-cols-[1.2fr_1fr] md:p-12">
          <div>
            <Eyebrow className="text-accent-strong">Limited drop · 150 units</Eyebrow>
            <h2 className="mt-4 text-[clamp(36px,4.2vw,56px)] font-extralight leading-none tracking-[-0.03em]">Ember 75</h2>
            <p className="mt-4 max-w-md text-ink-2">
              A one-time run in ember anodization with a brass plate and cream keycaps. Numbered, never restocked.
            </p>
            <button type="button" onClick={toggle} className={buttonStyles({ variant: notified ? "secondary" : "accent", size: "lg", className: "mt-8" })}>
              {notified ? <Check size={16} strokeWidth={1.5} /> : <Bell size={16} strokeWidth={1.25} />}
              {notified ? "You're on the list" : "Notify me"}
            </button>
          </div>
          <dl className="grid grid-cols-4 gap-px overflow-hidden rounded-xl border border-line bg-line text-center">
            {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
              <div key={unit} className="bg-paper py-6">
                <dd className="font-mono text-3xl font-light tabular-nums md:text-4xl">
                  {time ? String(time[unit]).padStart(2, "0") : "--"}
                </dd>
                <dt className="mt-1 text-[11px] uppercase tracking-[0.16em] text-ink-3">{unit}</dt>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
