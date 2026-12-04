import { skillGroups } from "@/data/portfolio";
import Reveal from "./Reveal";
import SectionLabel from "./SectionLabel";

const SPANS = {
  frontend: "md:col-span-2",
  backend: "md:col-span-1",
  data: "md:col-span-1",
  tools: "md:col-span-2",
  exploring: "md:col-span-3",
};

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative border-t border-line py-[clamp(4.5rem,10vh,8rem)]"
    >
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-[1.05fr_0.95fr] md:items-end">
          <div>
            <SectionLabel index="02">Toolkit</SectionLabel>
            <h2
              id="skills-title"
              className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ink"
            >
              Tools I actually use.
            </h2>
          </div>
          <p className="max-w-[42ch] text-sm leading-relaxed text-ink-soft md:justify-self-end md:pb-2">
            A short list on purpose. These are the technologies behind the projects below — not a
            wishlist.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {skillGroups.map((group, index) => (
            <Reveal
              key={group.id}
              delay={index * 60}
              className={`group relative flex flex-col rounded-xl border border-line bg-surface/50 p-6 transition-colors duration-500 hover:border-amber/35 md:p-7 ${
                SPANS[group.id] ?? ""
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] tracking-[0.24em] text-amber/80">
                  {group.index}
                </span>
                {group.primary && (
                  <span className="rounded-full border border-amber/30 bg-amber/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-gold">
                    Primary focus
                  </span>
                )}
              </div>

              <h3 className="mt-5 font-display text-xl font-semibold tracking-[-0.02em] text-ink">
                {group.title}
              </h3>
              <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-ink-soft">
                {group.note}
              </p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-[4px] border border-line px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-soft"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}