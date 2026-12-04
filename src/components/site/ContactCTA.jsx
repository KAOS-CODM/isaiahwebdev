import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { profile } from "@/data/portfolio";

export default function ContactCTA() {
    return (
        <section
            aria-labelledby="cta-title"
            className="relative overflow-hidden border-t border-line py-[clamp(4rem,9vh,6.5rem)]"
        >
            <div className="amber-glow pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

            <div className="container-x relative">
                <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-end">
                    <div>
                        <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                            {profile.availability}
                        </p>
                        <h2
                            id="cta-title"
                            className="mt-5 max-w-[18ch] font-display text-[clamp(2rem,4.4vw,3.2rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink"
                        >
                            Let&rsquo;s build something worth using.
                        </h2>
                        <p className="mt-5 max-w-[48ch] text-[15px] leading-relaxed text-ink-soft">
                            If you have a project in mind, a collaboration idea, or a role you think I&rsquo;d be a
                            good fit for, I&rsquo;d like to hear about it.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-end">
                        <Link
                            to="/contact"
                            className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-amber px-6 text-sm font-medium text-obsidian transition-colors duration-300 hover:bg-gold"
                        >
                            Start a conversation
                            <ArrowRight
                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                                aria-hidden="true"
                            />
                        </Link>
                        <a
                            href={`mailto:${profile.email}`}
                            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-line px-6 text-sm text-ink transition-colors duration-300 hover:border-amber/60 hover:text-gold"
                        >
                            <Mail className="h-4 w-4" aria-hidden="true" />
                            Email me
                        </a>
                        <a
                            href={profile.whatsapp}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-gold"
                        >
                            Message on WhatsApp
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}