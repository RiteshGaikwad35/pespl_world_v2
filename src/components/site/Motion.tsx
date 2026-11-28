import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

function useInView<T extends Element>(once = true) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return { ref, inView };
}

type Dir = "up" | "left" | "right" | "zoom" | "fade";

/** Scroll-triggered entrance animation. */
export function Reveal({
  children,
  delay = 0,
  dir = "up",
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  dir?: Dir;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      data-dir={dir}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** Animated number that counts up once visible. */
export function CountUp({
  to,
  suffix = "",
  duration = 1600,
}: {
  to: number;
  suffix?: string;
  duration?: number;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}

/** Animated progress bar that fills once visible. */
export function Bar({ value }: { value: number }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="h-1.5 w-full overflow-hidden rounded-full bg-deep-foreground/15">
      <div
        className="h-full rounded-full bg-gradient-to-r from-sky to-accent transition-[width] duration-[1600ms] ease-out"
        style={{ width: inView ? `${value}%` : "0%" }}
      />
    </div>
  );
}

/** Seamless, duplicated logo rail with a direction chosen by the homepage section. */
export function LogoMarquee({
  items,
  direction,
}: {
  items: { src: string; alt: string }[];
  direction: "left" | "right";
}) {
  return (
    <div className="logo-marquee overflow-hidden">
      <div className={`logo-marquee-track logo-marquee-${direction}`}>
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            className="logo-marquee-group"
          >
            {items.map((item) => (
              <div
                key={item.src}
                className="flex h-24 w-48 shrink-0 items-center justify-center rounded-lg border bg-card p-4 shadow-sm"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  className="max-h-full max-w-full object-contain"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
