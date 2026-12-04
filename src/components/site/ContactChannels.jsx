import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { profile, socials } from "@/data/portfolio";
import SocialIcon from "./SocialIcon";

export default function ContactChannels() {
    const [copied, setCopied] = useState(false);
    const timer = useRef(0);

    useEffect(() => () => clearTimeout(timer.current), []);

    const copyEmail = async () => {
        let done = false;

        try {
            await navigator.clipboard.writeText(profile.email);
            done = true;
        } catch {
            const field = document.createElement("textarea");
            field.value = profile.email;
            field.setAttribute("readonly", "");
            field.style.cssText = "position:fixed;left:-9999px;top:0";
            document.body.appendChild(field);
            field.select();
            done = document.execCommand("copy");
            document.body.removeChild(field);
        }

        if (!done) return;

        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 2200);
    };

    return (
        <div>
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface/50 px-4 py-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                    Email
                </span>
                <span className="break-all font-mono text-[13px] text-ink">{profile.email}</span>
                <button
                    type="button"
                    onClick={copyEmail}
                    className="ml-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft transition-colors hover:border-amber/50 hover:text-gold"
                >
                    {copied ? (
                        <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Copied
                        </>
                    ) : (
                        <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy
                        </>
                    )}
                </button>
                <span aria-live="polite" className="sr-only">
                    {copied ? "Email address copied to clipboard" : ""}
                </span>
            </div>

            <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-soft/70">
                Elsewhere
            </p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
                {socials.map((social) => (
                    <li key={social.label}>
                        <a
                            href={social.href}
                            target={social.href.startsWith("http") ? "_blank" : undefined}
                            rel="noreferrer noopener"
                            className="group flex min-h-[64px] items-center justify-between gap-4 py-4 transition-colors duration-300"
                        >
                            <span className="flex items-center gap-4">
                                <span className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors duration-300 group-hover:border-amber/40 group-hover:text-amber">
                                    <SocialIcon name={social.icon} className="h-3.5 w-3.5" />
                                </span>
                                <span>
                                    <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft/70">
                                        {social.label}
                                    </span>
                                    <span className="mt-1 block text-sm text-ink transition-colors duration-300 group-hover:text-gold">
                                        {social.handle}
                                    </span>
                                </span>
                            </span>
                            <ArrowUpRight
                                className="h-4 w-4 shrink-0 text-ink-soft transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber"
                                aria-hidden="true"
                            />
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}