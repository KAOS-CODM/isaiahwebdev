import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { arrayToLines, linesToArray } from "@/lib/admin/schema";

const inputClass =
    "mt-2 h-auto w-full rounded-lg border-line bg-obsidian px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/40 focus-visible:border-amber/60 focus-visible:ring-0 focus-visible:ring-offset-0";
const labelClass = "font-mono text-[10px] uppercase tracking-[0.18em] text-ink-soft";
const errorClass = "mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-red-300";
const hintClass = "mt-1.5 text-xs leading-relaxed text-ink-soft/70";

export function Field({ id, label, required, error, hint, children }) {
    return (
        <div className="min-w-0">
            <Label htmlFor={id} className={labelClass}>
                {label}
                {required && (
                    <span className="ml-1 text-amber" aria-hidden="true">
                        *
                    </span>
                )}
            </Label>
            {children}
            {error ? (
                <p className={errorClass} role="alert">
                    {error}
                </p>
            ) : (
                hint && <p className={hintClass}>{hint}</p>
            )}
        </div>
    );
}

export function TextField({ id, label, required, error, hint, className = "", ...props }) {
    return (
        <Field id={id} label={label} required={required} error={error} hint={hint}>
            <Input
                id={id}
                aria-invalid={Boolean(error)}
                className={`${inputClass} ${className}`}
                {...props}
            />
        </Field>
    );
}

export function TextAreaField({ id, label, required, error, hint, rows = 4, ...props }) {
    return (
        <Field id={id} label={label} required={required} error={error} hint={hint}>
            <Textarea
                id={id}
                rows={rows}
                aria-invalid={Boolean(error)}
                className={`${inputClass} resize-y leading-relaxed`}
                {...props}
            />
        </Field>
    );
}

export function SelectField({ id, label, required, error, hint, options = [], ...props }) {
    return (
        <Field id={id} label={label} required={required} error={error} hint={hint}>
            <div className="relative">
                <select
                    id={id}
                    aria-invalid={Boolean(error)}
                    className={`${inputClass} appearance-none pr-9`}
                    {...props}
                >
                    {options.map((option) => {
                        const value = typeof option === "string" ? option : option.value;
                        const text = typeof option === "string" ? option : option.label;
                        return (
                            <option key={value} value={value} className="bg-obsidian text-ink">
                                {text}
                            </option>
                        );
                    })}
                </select>
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="pointer-events-none absolute right-3 top-1/2 mt-1 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft"
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </div>
        </Field>
    );
}

/** Edits a string array as one-per-line text without fighting the caret. */
export function LinesField({ id, label, values, onChange, required, error, hint, rows = 4 }) {
    const [text, setText] = useState(arrayToLines(values));

    useEffect(() => {
        const parsed = linesToArray(text);
        if (parsed.join("\n") !== values.join("\n")) setText(arrayToLines(values));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [values]);

    return (
        <Field
            id={id}
            label={label}
            required={required}
            error={error}
            hint={hint || "One per line."}
        >
            <Textarea
                id={id}
                rows={rows}
                value={text}
                onChange={(event) => {
                    setText(event.target.value);
                    onChange(linesToArray(event.target.value));
                }}
                className={`${inputClass} resize-y leading-relaxed`}
            />
        </Field>
    );
}

export function ToggleField({ id, label, description, checked, onChange, disabled }) {
    return (
        <div className="flex items-start justify-between gap-4 rounded-lg border border-line bg-obsidian px-3.5 py-3">
            <div className="min-w-0">
                <Label htmlFor={id} className="text-sm font-medium text-ink">
                    {label}
                </Label>
                {description && <p className="mt-1 text-xs leading-relaxed text-ink-soft">{description}</p>}
            </div>
            <Switch
                id={id}
                checked={Boolean(checked)}
                onCheckedChange={onChange}
                disabled={disabled}
                className="mt-0.5 data-[state=checked]:bg-amber data-[state=unchecked]:bg-line"
            />
        </div>
    );
}

export { inputClass, labelClass };