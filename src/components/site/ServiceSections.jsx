import {
    Check,
    Code2,
    Database,
    Laptop,
    Rocket,
    Server,
    Settings,
    Smartphone,
    Star,
    Wrench,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import Reveal from "./Reveal";

/**
 * Renders the backend's ordered service sections.
 *
 * Supported types (backend/src/lib/services-schema.js):
 *   richText, bulletList, numberedList, featureGrid, technologyList,
 *   deliverables, callout, image
 *
 * Sections arrive already filtered by `enabled` and sorted by `order`. A type
 * this component doesn't know still renders its heading and intro instead of
 * being silently dropped.
 */

const FEATURE_ICONS = {
    "fa-check": Check,
    "fa-code": Code2,
    "fa-cogs": Settings,
    "fa-database": Database,
    "fa-laptop-code": Laptop,
    "fa-mobile-alt": Smartphone,
    "fa-rocket": Rocket,
    "fa-server": Server,
    "fa-star": Star,
    "fa-tools": Wrench,
};

function paragraphs(text) {
    return String(text || "")
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean);
}

function strings(value) {
    return Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()) : [];
}

function RichText({ content }) {
    const blocks = paragraphs(content?.text);
    if (!blocks.length) return null;
    return (
        <div className="mt-4 space-y-4 text-[15px] leading-[1.75] text-ink-soft md:text-base">
            {blocks.map((block, index) => (
                <p key={index}>{block}</p>
            ))}
        </div>
    );
}

function BulletList({ content }) {
    const items = strings(content?.items);
    if (!items.length) return null;
    return (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {items.map((item, index) => (
                <li
                    key={index}
                    className="flex items-start gap-3 rounded-lg border border-line bg-surface/40 p-4"
                >
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                    <span className="text-sm leading-relaxed text-ink-soft">{item}</span>
                </li>
            ))}
        </ul>
    );
}

function NumberedList({ content }) {
    const items = strings(content?.items);
    if (!items.length) return null;
    return (
        <ol className="mt-5 border-t border-line">
            {items.map((item, index) => (
                <li
                    key={index}
                    className="grid gap-2 border-b border-line py-4 sm:grid-cols-[auto_1fr] sm:items-baseline sm:gap-6"
                >
                    <span className="font-mono text-[11px] tracking-[0.2em] text-amber/80">
                        {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm leading-relaxed text-ink-soft">{item}</p>
                </li>
            ))}
        </ol>
    );
}

function FeatureGrid({ content }) {
    const items = Array.isArray(content?.items)
        ? content.items.filter((item) => item && (item.title || item.description))
        : [];
    if (!items.length) return null;
    return (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {items.map((item, index) => {
                const Icon = FEATURE_ICONS[item.icon] ?? Check;
                return (
                    <li key={index} className="rounded-xl border border-line bg-surface/40 p-5">
                        <span className="grid h-9 w-9 place-items-center rounded-[6px] border border-line bg-obsidian text-amber">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        {item.title && (
                            <p className="mt-4 font-display text-base font-semibold tracking-[-0.01em] text-ink">
                                {item.title}
                            </p>
                        )}
                        {item.description && (
                            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.description}</p>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

function ChipList({ items }) {
    if (!items.length) return null;
    return (
        <ul className="mt-5 flex flex-wrap gap-2">
            {items.map((item, index) => (
                <li
                    key={`${item}-${index}`}
                    className="rounded-[4px] border border-line px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-soft"
                >
                    {item}
                </li>
            ))}
        </ul>
    );
}

function Deliverables({ deliverables, content }) {
    const items = strings(content?.items).length ? strings(content.items) : deliverables;
    if (!items.length) return null;
    return (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {items.map((item, index) => (
                <li
                    key={`${item}-${index}`}
                    className="flex items-start gap-3 rounded-lg border border-line bg-surface/40 p-4"
                >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
                    <span className="text-sm leading-relaxed text-ink-soft">{item}</span>
                </li>
            ))}
        </ul>
    );
}

function Callout({ content }) {
    const blocks = paragraphs(content?.text);
    if (!blocks.length) return null;
    const tone =
        content?.style === "highlight"
            ? "border-amber/30 bg-amber/[0.06] text-gold/90"
            : content?.style === "note"
                ? "border-line bg-obsidian text-ink-soft"
                : "border-line bg-surface/40 text-ink-soft";
    return (
        <div className={`mt-5 space-y-3 rounded-xl border p-5 text-sm leading-relaxed ${tone}`}>
            {blocks.map((block, index) => (
                <p key={index}>{block}</p>
            ))}
        </div>
    );
}

function SectionImage({ content }) {
    if (!content?.src) return null;
    return (
        <figure className="mt-5 overflow-hidden rounded-xl border border-line bg-surface">
            <Image
                src={content.src}
                alt={content.alt || ""}
                className="aspect-[16/10] w-full object-cover"
            />
            {content.caption && (
                <figcaption className="border-t border-line px-4 py-3 text-xs leading-relaxed text-ink-soft">
                    {content.caption}
                </figcaption>
            )}
        </figure>
    );
}

function renderBody(section, { technologies, deliverables }) {
    switch (section.type) {
        case "richText":
            return <RichText content={section.content} />;
        case "bulletList":
            return <BulletList content={section.content} />;
        case "numberedList":
            return <NumberedList content={section.content} />;
        case "featureGrid":
            return <FeatureGrid content={section.content} />;
        case "technologyList":
            return (
                <ChipList
                    items={strings(section.content?.items).length ? strings(section.content.items) : technologies}
                />
            );
        case "deliverables":
            return <Deliverables deliverables={deliverables} content={section.content} />;
        case "callout":
            return <Callout content={section.content} />;
        case "image":
            return <SectionImage content={section.content} />;
        default:
            return null;
    }
}

export default function ServiceSections({
    sections = [],
    technologies = [],
    deliverables = [],
    className = "",
}) {
    const visible = sections.filter((section) => section && section.enabled !== false);
    if (!visible.length) return null;

    return (
        <div className={`space-y-10 ${className}`}>
            {visible.map((section) => {
                const body = renderBody(section, { technologies, deliverables });
                if (!section.heading && !section.intro && !body) return null;
                return (
                    <Reveal
                        key={section.id}
                        as="section"
                        aria-label={section.heading || section.type}
                    >
                        {section.heading && (
                            <h2 className="font-display text-[clamp(1.3rem,2.4vw,1.75rem)] font-semibold tracking-[-0.02em] text-ink">
                                {section.heading}
                            </h2>
                        )}
                        {section.intro && (
                            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ink-soft">{section.intro}</p>
                        )}
                        {body}
                    </Reveal>
                );
            })}
        </div>
    );
}