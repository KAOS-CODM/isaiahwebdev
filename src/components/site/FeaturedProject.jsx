import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Image } from "@/components/ui/image";

const FAVOURITES_KEY = "iya:favourites";

function readFavourites() {
    try {
        const parsed = JSON.parse(localStorage.getItem(FAVOURITES_KEY) || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export default function FeaturedProject({ project }) {
    const cardRef = useRef(null);
    const bodyRef = useRef(null);
    const mediaRef = useRef(null);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setSaved(readFavourites().includes(project.slug));
    }, [project.slug]);

    const toggleSaved = () => {
        setSaved((previous) => {
            const next = !previous;
            try {
                const set = new Set(readFavourites());
                if (next) set.add(project.slug);
                else set.delete(project.slug);
                localStorage.setItem(FAVOURITES_KEY, JSON.stringify([...set]));
            } catch {
                /* storage unavailable — the toggle still works for this visit */
            }
            return next;
        });
    };

    /* Photo fills the text column's height (side-by-side only). */
    useEffect(() => {
        const card = cardRef.current;
        const body = bodyRef.current;
        if (!card || !body) return;

        const measure = () => {
            if (window.getComputedStyle(card).display !== "flex") {
                card.style.removeProperty("--fp-photo");
                return;
            }
            const children = body.children;
            const gap = parseFloat(window.getComputedStyle(body).rowGap) || 0;
            let height = gap * Math.max(0, children.length - 1);
            for (const child of children) height += child.getBoundingClientRect().height;
            const next = `${Math.ceil(height)}px`;
            if (card.style.getPropertyValue("--fp-photo") !== next) {
                card.style.setProperty("--fp-photo", next);
            }
        };

        let frame = 0;
        const schedule = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(measure);
        };

        measure();
        let observer;
        if (typeof ResizeObserver === "function") {
            observer = new ResizeObserver(schedule);
            observer.observe(body);
        } else {
            window.addEventListener("resize", schedule);
        }
        if (document.fonts?.ready) document.fonts.ready.then(schedule).catch(() => { });

        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
            window.removeEventListener("resize", schedule);
        };
    }, []);

    /* The photo dissolves in through an ordered 4×4 Bayer dither. */
    useEffect(() => {
        const target = mediaRef.current;
        if (!target) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const CELL = 5;
        const TILE = CELL * 4;
        const DURATION = 1000;
        const LIMIT = DURATION + 800;
        const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

        const tile = document.createElement("canvas");
        tile.width = TILE;
        tile.height = TILE;
        const context = tile.getContext("2d");
        if (!context) return;

        let level = -1;
        let stopped = false;
        let finished = false;
        let frame = 0;
        let timer = 0;

        const finish = () => {
            if (finished) return;
            finished = true;
            [
                "-webkit-mask-image",
                "mask-image",
                "-webkit-mask-repeat",
                "mask-repeat",
                "-webkit-mask-size",
                "mask-size",
            ].forEach((property) => target.style.removeProperty(property));
        };

        const paint = (value) => {
            context.clearRect(0, 0, TILE, TILE);
            context.fillStyle = "#000";
            context.beginPath();
            for (let row = 0; row < 4; row += 1) {
                for (let column = 0; column < 4; column += 1) {
                    if (BAYER[row * 4 + column] >= value) continue;
                    context.rect(column * CELL, row * CELL, CELL, CELL);
                }
            }
            context.fill();

            const url = `url("${tile.toDataURL()}")`;
            target.style.setProperty("-webkit-mask-image", url);
            target.style.setProperty("mask-image", url);
            target.style.setProperty("-webkit-mask-repeat", "repeat");
            target.style.setProperty("mask-repeat", "repeat");
            target.style.setProperty("-webkit-mask-size", `${TILE}px ${TILE}px`);
            target.style.setProperty("mask-size", `${TILE}px ${TILE}px`);
        };

        paint(0);

        let start = null;
        const step = (now) => {
            if (stopped || finished) return;
            if (start === null) start = now;
            const progress = Math.min(1, (now - start) / DURATION);
            const next = Math.round(progress * 17);
            if (next !== level) {
                level = next;
                if (next > 16) {
                    finish();
                    return;
                }
                paint(next);
            }
            frame = requestAnimationFrame(step);
        };

        frame = requestAnimationFrame(step);
        timer = setTimeout(finish, LIMIT);

        return () => {
            stopped = true;
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            finish();
        };
    }, []);

    return (
        <div className="fp-section">
            <article ref={cardRef} className="fp-card" aria-labelledby={`project-${project.slug}`}>
                <div ref={mediaRef} className="fp-media">
                    <div className="fp-photo-wrap">
                        {project.image ? (
                            <Image src={project.image} alt={project.alt} className="fp-photo" loading="eager" />
                        ) : (
                            <div className="grid h-full place-items-center">
                                <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-soft/30">
                                    {project.name}
                                </span>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        className="fp-fav"
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${project.name} from favourites` : `Add ${project.name} to favourites`}
                        onClick={toggleSaved}
                    >
                        <svg className="fp-fav-icon" viewBox="0 0 33.4769 33.4769" aria-hidden="true" focusable="false">
                            <circle className="fp-fav-disc" cx="16.7385" cy="16.7385" r="16.7385" />
                            <path
                                className="fp-fav-heart"
                                d="M17.0442 24.9315L9.68602 18.2665C5.68703 14.2675 11.5655 6.58941 17.0442 12.8012C22.5228 6.58941 28.3747 14.2941 24.4023 18.2665L17.0442 24.9315Z"
                            />
                        </svg>
                    </button>
                </div>

                <div ref={bodyRef} className="fp-body">
                    <div className="fp-text">
                        <p className="fp-eyebrow">{project.category}</p>
                        <h3 id={`project-${project.slug}`} className="fp-title">
                            {project.name}
                        </h3>
                        <p className="fp-desc">{project.description}</p>

                        <div className="fp-links">
                            <Link className="fp-link" to="/projects/$slug" params={{ slug: project.slug }}>
                                Case study
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                            {project.site && (
                                <a
                                    className="fp-link"
                                    href={project.site}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                >
                                    Live site
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            )}
                            {project.github && (
                                <a
                                    className="fp-link"
                                    href={project.github}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                >
                                    Source code
                                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            )}
                        </div>
                    </div>

                    <ul className="fp-tags">
                        {(project.technologies ?? []).map((technology) => (
                            <li key={technology} className="fp-tag">
                                {technology}
                            </li>
                        ))}
                    </ul>
                </div>
            </article>
        </div>
    );
}