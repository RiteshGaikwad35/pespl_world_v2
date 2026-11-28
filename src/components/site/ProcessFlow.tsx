import { useEffect, useState } from "react";
import { biodrumProcess } from "@/content/site";

// Animated, illustrative treatment flow. Click a stage to pause on it.
export function ProcessFlow({
  dark = false,
  steps = biodrumProcess,
}: {
  dark?: boolean;
  steps?: string[];
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((a) => (a + 1) % steps.length), 1400);
    return () => clearInterval(t);
  }, [paused, steps.length]);
  const base = dark ? "border-deep-foreground/20" : "border-border bg-card";
  return (
    <div>
      <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((s, i) => {
          const on = i === active;
          const done = i < active;
          const key = s === "BIODRUM MBBR" || s === "BIODRUM module";
          return (
            <li key={s}>
              <button
                onClick={() => {
                  setActive(i);
                  setPaused(true);
                }}
                className={`relative w-full overflow-hidden border p-4 text-left transition-all duration-500 ${base} ${on ? "border-accent -translate-y-1 shadow-lg" : ""} ${key ? "ring-1 ring-accent/50" : ""}`}
              >
                <span
                  className={`absolute inset-x-0 bottom-0 h-1 bg-accent transition-all duration-700 ${on || done ? "w-full" : "w-0"}`}
                />
                <span className="text-xs opacity-60">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-1 font-semibold">{s}</p>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-4 text-xs opacity-70">
        <button onClick={() => setPaused(!paused)} className="underline">
          {paused ? "Play animation" : "Pause animation"}
        </button>
        <span>
          Illustrative flow — each project's process is engineered to its own inlet characteristics.
        </span>
      </div>
    </div>
  );
}
