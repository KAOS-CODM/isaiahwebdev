import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, X, ZoomIn } from "lucide-react";
import { Image } from "@/components/ui/image";

const AUTOPLAY_MS = 4500;
const DRIFT = ["kb-1", "kb-2", "kb-3", "kb-4", "kb-5"];

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildCycle(length, previousLast = -1) {
  if (length <= 1) return [0];
  let next = shuffle(Array.from({ length }, (_, i) => i));
  if (previousLast !== -1 && next[0] === previousLast && next.length > 1) {
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}

export default function ProjectGallery({ images = [], title, projectKey = "" }) {
  const safeImages = useMemo(() => (Array.isArray(images) ? images.filter((img) => img?.src) : []), [images]);
  const count = safeImages.length;
  const [order, setOrder] = useState(() => Array.from({ length: count }, (_, i) => i));
  const [pos, setPos] = useState(0);
  const [broken, setBroken] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const swipe = useRef({ x: 0, y: 0, active: false });
  const queueRef = useRef([]);
  const initializedKeyRef = useRef("");
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  const activeIndex = order[pos] ?? 0;
  const current = safeImages[activeIndex];

  useEffect(() => {
    setBroken({});
    setPos(0);
    setLightboxOpen(false);
    setUserPaused(false);
    const initial = Array.from({ length: count }, (_, i) => i);
    setOrder(initial);
    queueRef.current = initial;
    initializedKeyRef.current = "";
  }, [count, projectKey]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(Boolean(mql.matches));
    update();
    mql.addEventListener?.("change", update);
    return () => mql.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const onVis = () => setIsHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (count <= 1) return;
    const key = `${projectKey}::${count}`;
    if (initializedKeyRef.current === key) return;
    initializedKeyRef.current = key;
    const firstCycle = buildCycle(count);
    queueRef.current = firstCycle;
    setOrder(firstCycle);
    setPos(0);
  }, [count, projectKey]);

  const goToPos = useCallback((nextPos) => {
    if (count <= 0) return;
    setPos(((nextPos % count) + count) % count);
  }, [count]);

  const advance = useCallback((step) => {
    if (count <= 1) return;
    setPos((currentPos) => {
      let nextPos = currentPos + step;
      if (nextPos >= count) {
        const last = queueRef.current[count - 1] ?? -1;
        const nextCycle = buildCycle(count, last);
        queueRef.current = nextCycle;
        setOrder(nextCycle);
        nextPos = 0;
      } else if (nextPos < 0) {
        nextPos = count - 1;
      }
      return nextPos;
    });
  }, [count]);

  const paused = reducedMotion || userPaused || isHovering || focusWithin || lightboxOpen || isHidden || count <= 1;

  useEffect(() => {
    if (paused) return undefined;
    const id = window.setInterval(() => advance(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, advance]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); setLightboxOpen(false); }
      if (e.key === "ArrowLeft") { e.preventDefault(); advance(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); advance(1); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, advance]);

  if (count === 0) return null;

  const onKeyDown = (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); advance(-1); }
    else if (event.key === "ArrowRight") { event.preventDefault(); advance(1); }
    else if (event.key === "Home") { event.preventDefault(); goToPos(0); }
    else if (event.key === "End") { event.preventDefault(); goToPos(count - 1); }
  };

  const onTouchStart = (event) => {
    const touch = event.changedTouches[0];
    swipe.current = { x: touch.clientX, y: touch.clientY, active: true };
  };
  const onTouchEnd = (event) => {
    if (!swipe.current.active) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipe.current.x;
    const dy = touch.clientY - swipe.current.y;
    swipe.current.active = false;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) advance(dx < 0 ? 1 : -1);
  };

  const alt = current?.alt || `${title} screenshot ${activeIndex + 1}`;
  const controlClass = "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-obsidian/80 text-ink backdrop-blur transition-colors duration-300 hover:border-amber/50 hover:text-amber sm:h-11 sm:w-11";

  return (
    <figure className="min-w-0">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${title} project images`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusWithin(false); }}
        className="relative overflow-hidden rounded-xl border border-line bg-obsidian sm:rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-amber/60"
      >
        <div className="relative h-[clamp(220px,46vh,600px)] w-full">
          {broken[activeIndex] ? (
            <div className="grid h-full place-items-center px-6 text-center">
              <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-ink-soft/70">This image could not be loaded</p>
            </div>
          ) : (
            <div key={current?.src || activeIndex} className={`${reducedMotion ? "" : "kb-reveal"} h-full w-full`}>
              <Image
                src={current?.src}
                alt={alt}
                fittingType="fit"
                onError={() => setBroken((p) => ({ ...p, [activeIndex]: true }))}
                className={`h-full w-full object-contain ${reducedMotion ? "" : DRIFT[activeIndex % DRIFT.length]}`}
              />
            </div>
          )}
        </div>

        {count > 1 && (
          <>
            <button type="button" onClick={() => advance(-1)} aria-label="Previous image" className={`${controlClass} left-2 sm:left-4`}>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => advance(1)} aria-label="Next image" className={`${controlClass} right-2 sm:right-4`}>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {count > 1 && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                aria-pressed={userPaused}
                className="grid h-9 w-9 place-items-center rounded-full border border-line bg-obsidian/80 text-ink backdrop-blur transition-colors hover:border-amber/50 hover:text-amber"
              >
                {userPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open image in lightbox"
              className="grid h-9 w-9 place-items-center rounded-full border border-line bg-obsidian/80 text-ink backdrop-blur transition-colors hover:border-amber/50 hover:text-amber"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {count > 1 && (
            <span className="rounded-full border border-line bg-obsidian/80 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-ink-soft backdrop-blur">
              {String(pos + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          )}
        </div>
      </div>

      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2" aria-label="Image indicators">
          {order.map((imgIndex, indicatorPos) => (
            <button
              key={`${imgIndex}-${indicatorPos}`}
              type="button"
              onClick={() => goToPos(indicatorPos)}
              aria-label={`Go to image ${indicatorPos + 1}`}
              aria-current={indicatorPos === pos ? "true" : undefined}
              className={`h-2.5 w-2.5 rounded-full border transition-all ${indicatorPos === pos ? "border-amber bg-amber scale-110" : "border-line bg-transparent hover:border-ink-soft/60"}`}
            />
          ))}
        </div>
      )}

      {count > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {order.map((imgIndex, thumbPos) => {
            const image = safeImages[imgIndex];
            return (
              <button
                key={`${image.src}-${thumbPos}`}
                type="button"
                onClick={() => goToPos(thumbPos)}
                aria-label={`Show image ${thumbPos + 1} of ${count}`}
                aria-current={thumbPos === pos ? "true" : undefined}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-md border transition-colors duration-300 sm:h-16 sm:w-24 ${thumbPos === pos ? "border-amber" : "border-line hover:border-ink-soft/40"}`}
              >
                <Image src={image.src} alt="" aria-hidden="true" className="h-full w-full object-cover object-top" />
              </button>
            );
          })}
        </div>
      )}

      <p aria-live="polite" className="sr-only">{`Image ${pos + 1} of ${count}${current?.alt ? `: ${current.alt}` : ""}`}</p>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image lightbox`}
          onClick={(e) => { if (e.target === e.currentTarget) setLightboxOpen(false); }}
        >
          <div ref={dialogRef} className="relative mx-auto flex h-full max-w-6xl flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3 text-ink">
              <p className="font-mono text-xs tracking-[0.16em] text-ink-soft">{count > 1 ? `${pos + 1} / ${count}` : title}</p>
              <div className="flex items-center gap-2">
                {count > 1 && (
                  <button type="button" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? "Play slideshow" : "Pause slideshow"} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-obsidian/70 text-ink hover:border-amber/50 hover:text-amber">
                    {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </button>
                )}
                <button ref={closeButtonRef} type="button" onClick={() => setLightboxOpen(false)} aria-label="Close lightbox" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-obsidian/70 text-ink hover:border-amber/50 hover:text-amber">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="relative min-h-0 flex-1">
              {count > 1 && (
                <>
                  <button type="button" onClick={() => advance(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-obsidian/70 text-ink hover:border-amber/50 hover:text-amber">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => advance(1)} aria-label="Next image" className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-obsidian/70 text-ink hover:border-amber/50 hover:text-amber">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <div className="flex h-full items-center justify-center overflow-hidden rounded-xl border border-line bg-obsidian/40 p-2" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                {!broken[activeIndex] ? (
                  <Image src={current?.src} alt={alt} fittingType="fit" className="max-h-full w-full object-contain" onError={() => setBroken((p) => ({ ...p, [activeIndex]: true }))} />
                ) : (
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-soft/70">This image could not be loaded</p>
                )}
              </div>
            </div>
            {count > 1 && (
              <div className="mt-3 flex justify-center gap-2">
                {order.map((imgIndex, indicatorPos) => (
                  <button key={`lb-${imgIndex}-${indicatorPos}`} type="button" onClick={() => goToPos(indicatorPos)} aria-label={`Go to image ${indicatorPos + 1}`} aria-current={indicatorPos === pos ? "true" : undefined} className={`h-2.5 w-2.5 rounded-full border ${indicatorPos === pos ? "border-amber bg-amber" : "border-line bg-transparent hover:border-ink-soft/60"}`} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}
