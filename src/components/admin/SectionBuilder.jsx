import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Copy,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  SECTION_ICONS,
  SECTION_STYLES,
  SECTION_TYPE_LABELS,
  SECTION_TYPES,
  createSection,
  duplicateSection,
} from "@/lib/admin/schema";
import { SelectField, TextAreaField, TextField, ToggleField, inputClass } from "./fields";
import { InlineNotice } from "./feedback";

const MAX_SECTIONS = 20;

const iconOptions = [
  { value: "", label: "No icon" },
  ...SECTION_ICONS.map((icon) => ({ value: icon, label: icon.replace("fa-", "").replace(/-/g, " ") })),
];

function ItemList({ id, items, onChange, addLabel, placeholder }) {
  const update = (index, value) =>
    onChange(items.map((item, position) => (position === index ? value : item)));
  const remove = (index) => onChange(items.filter((_, position) => position !== index));

  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <input
            id={`${id}-${index}`}
            value={item}
            onChange={(event) => update(index, event.target.value)}
            placeholder={placeholder}
            className={`${inputClass} mt-0 flex-1`}
            aria-label={`Item ${index + 1}`}
          />
          <button
            type="button"
            onClick={() => remove(index)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:border-red-400/50 hover:text-red-300"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">Remove item {index + 1}</span>
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-line px-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:border-amber/40 hover:text-gold"
      >
        <Plus className="h-3 w-3" aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  );
}

function FeatureList({ id, items, onChange }) {
  const update = (index, patch) =>
    onChange(items.map((item, position) => (position === index ? { ...item, ...patch } : item)));
  const remove = (index) => onChange(items.filter((_, position) => position !== index));

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border border-line bg-obsidian p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-soft/60">
              Feature {index + 1}
            </span>
            <button
              type="button"
              onClick={() => remove(index)}
              className="grid h-7 w-7 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:border-red-400/50 hover:text-red-300"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Remove feature {index + 1}</span>
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              id={`${id}-title-${index}`}
              label="Title"
              value={item.title || ""}
              onChange={(event) => update(index, { title: event.target.value })}
            />
            <SelectField
              id={`${id}-icon-${index}`}
              label="Icon"
              value={item.icon || ""}
              onChange={(event) => update(index, { icon: event.target.value })}
              options={iconOptions}
            />
          </div>
          <div className="mt-3">
            <TextAreaField
              id={`${id}-description-${index}`}
              label="Description"
              rows={2}
              value={item.description || ""}
              onChange={(event) => update(index, { description: event.target.value })}
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, { title: "", description: "", icon: "" }])}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-line px-3 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:border-amber/40 hover:text-gold"
      >
        <Plus className="h-3 w-3" aria-hidden="true" />
        Add feature
      </button>
    </div>
  );
}

function SectionBody({ section, onContent, technologies, deliverables }) {
  const content = section.content || {};
  const id = section.id;

  switch (section.type) {
    case "richText":
      return (
        <TextAreaField
          id={`${id}-text`}
          label="Text"
          rows={5}
          value={content.text || ""}
          onChange={(event) => onContent({ text: event.target.value })}
          hint="Blank lines start a new paragraph."
        />
      );
    case "callout":
      return (
        <div className="space-y-3">
          <TextAreaField
            id={`${id}-text`}
            label="Text"
            rows={3}
            value={content.text || ""}
            onChange={(event) => onContent({ text: event.target.value })}
          />
          <SelectField
            id={`${id}-style`}
            label="Style"
            value={content.style || "info"}
            onChange={(event) => onContent({ style: event.target.value })}
            options={SECTION_STYLES}
          />
        </div>
      );
    case "bulletList":
    case "numberedList":
      return (
        <div>
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft">Items</p>
          <ItemList
            id={`${id}-item`}
            items={Array.isArray(content.items) ? content.items : []}
            onChange={(items) => onContent({ items })}
            addLabel="Add item"
            placeholder="List item"
          />
        </div>
      );
    case "featureGrid":
      return (
        <FeatureList
          id={id}
          items={Array.isArray(content.items) ? content.items : []}
          onChange={(items) => onContent({ items })}
        />
      );
    case "technologyList":
      return (
        <InlineNotice>
          Uses the service&rsquo;s Technologies list
          {technologies.length ? `: ${technologies.join(", ")}` : " — add technologies above."}
        </InlineNotice>
      );
    case "deliverables":
      return (
        <InlineNotice>
          Uses the service&rsquo;s Deliverables list
          {deliverables.length ? `: ${deliverables.join(", ")}` : " — add deliverables above."}
        </InlineNotice>
      );
    case "image":
      return (
        <div className="grid gap-3">
          <TextField
            id={`${id}-src`}
            label="Image source"
            value={content.src || ""}
            onChange={(event) => onContent({ src: event.target.value })}
            placeholder="https://…"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              id={`${id}-alt`}
              label="Alternative text"
              value={content.alt || ""}
              onChange={(event) => onContent({ alt: event.target.value })}
            />
            <TextField
              id={`${id}-caption`}
              label="Caption"
              value={content.caption || ""}
              onChange={(event) => onContent({ caption: event.target.value })}
            />
          </div>
        </div>
      );
    default:
      return null;
  }
}

/** The eight service section types, editable in order. */
export default function SectionBuilder({ sections, onChange, technologies = [], deliverables = [] }) {
  const [addType, setAddType] = useState("richText");
  const [expanded, setExpanded] = useState({});

  const update = (id, patch) =>
    onChange(sections.map((section) => (section.id === id ? { ...section, ...patch } : section)));
  const updateContent = (id, patch) =>
    onChange(
      sections.map((section) =>
        section.id === id ? { ...section, content: { ...section.content, ...patch } } : section
      )
    );
  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {sections.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-ink-soft">
          No sections yet. Add the first block of the service page.
        </p>
      ) : (
        <ol className="space-y-3">
          {sections.map((section, index) => {
            const open = expanded[section.id] ?? false;
            return (
              <li
                key={section.id}
                className={`rounded-lg border bg-obsidian ${
                  section.enabled === false ? "border-line/60 opacity-70" : "border-line"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
                  <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-amber/80">
                    {SECTION_TYPE_LABELS[section.type] || section.type}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">
                    {section.heading || <span className="text-ink-soft/60">Untitled section</span>}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft/50">
                    {index + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:text-gold disabled:opacity-40"
                    >
                      <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">Move section up</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={index === sections.length - 1}
                      className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:text-gold disabled:opacity-40"
                    >
                      <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">Move section down</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange([...sections, duplicateSection(section)])}
                      disabled={sections.length >= MAX_SECTIONS}
                      className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:text-gold disabled:opacity-40"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">Duplicate section</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange(sections.filter((entry) => entry.id !== section.id))}
                      className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink-soft transition-colors hover:border-red-400/50 hover:text-red-300"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">Delete section</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpanded((current) => ({ ...current, [section.id]: !open }))}
                      aria-expanded={open}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-2 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-soft transition-colors hover:text-gold"
                    >
                      <ChevronDown
                        className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                      {open ? "Close" : "Edit"}
                    </button>
                  </div>
                </div>

                {open && (
                  <div className="space-y-4 border-t border-line px-3 py-3.5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <TextField
                        id={`${section.id}-heading`}
                        label="Heading"
                        value={section.heading || ""}
                        onChange={(event) => update(section.id, { heading: event.target.value })}
                      />
                      <TextField
                        id={`${section.id}-intro`}
                        label="Intro"
                        value={section.intro || ""}
                        onChange={(event) => update(section.id, { intro: event.target.value })}
                      />
                    </div>
                    <SectionBody
                      section={section}
                      onContent={(patch) => updateContent(section.id, patch)}
                      technologies={technologies}
                      deliverables={deliverables}
                    />
                    <ToggleField
                      id={`${section.id}-enabled`}
                      label="Visible on the public page"
                      description="Disabled sections stay in the record but are not rendered."
                      checked={section.enabled !== false}
                      onChange={(value) => update(section.id, { enabled: value })}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <div className="flex flex-wrap items-end gap-2 rounded-lg border border-line bg-surface/30 p-3">
        <div className="min-w-[180px] flex-1">
          <SelectField
            id="section-add-type"
            label="Add a section"
            value={addType}
            onChange={(event) => setAddType(event.target.value)}
            options={SECTION_TYPES.map((type) => ({ value: type, label: SECTION_TYPE_LABELS[type] }))}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const section = createSection(addType);
            onChange([...sections, section]);
            setExpanded((current) => ({ ...current, [section.id]: true }));
          }}
          disabled={sections.length >= MAX_SECTIONS}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-amber px-4 text-xs font-medium text-obsidian transition-colors hover:bg-gold disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add section
        </button>
      </div>
    </div>
  );
}