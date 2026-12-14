import { useEffect, useState } from "react";
import { SCENES } from "./illustrations.jsx";

function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(target ?? 0);
  useEffect(() => {
    if (typeof target !== "number") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

function level(minutes) {
  if (minutes < 30) return { label: "Attente courte", bar: "bg-emerald-500", text: "text-emerald-700" };
  if (minutes < 60) return { label: "Attente modérée", bar: "bg-amber-500", text: "text-amber-700" };
  return { label: "Forte affluence", bar: "bg-rose-500", text: "text-rose-700" };
}

export default function AttractionCard({ attraction, minutes, loading, best, index }) {
  const hasResult = typeof minutes === "number";
  const shown = useCountUp(hasResult ? minutes : undefined);
  const Scene = SCENES[attraction.id];
  const lvl = hasResult ? level(minutes) : null;

  return (
    <article
      className={`card-in group flex flex-col overflow-hidden rounded-3xl border-4 bg-white transition hover:-translate-y-2 hover:-rotate-1 ${attraction.accent.border} ${attraction.accent.shadow}`}
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="relative h-40 overflow-hidden sm:h-44">
        <div className="h-full w-full transition duration-500 group-hover:scale-105">
          <Scene />
        </div>
        {best && (
          <span className="badge-pop absolute right-3 top-3 rounded-full bg-amber-park px-3 py-1 text-xs font-bold text-jungle-950 shadow">
            Attente la plus courte
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-extrabold text-jungle-900">{attraction.name}</h3>
        <p className="mt-1 flex-1 text-sm text-slate-600">{attraction.description}</p>

        <div className="mt-4" aria-live="polite">
          {loading ? (
            <div className="space-y-2" aria-hidden="true">
              <div className="shimmer h-9 w-24 rounded-md" />
              <div className="shimmer h-2 w-full rounded-full" />
            </div>
          ) : hasResult ? (
            <>
              <p className="text-4xl font-extrabold tabular-nums text-jungle-900">
                ≈ {Math.round(shown)} <span className="text-base font-semibold text-slate-600">min</span>
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200" aria-hidden="true">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${lvl.bar}`}
                  style={{ width: `${Math.min(100, (minutes / 120) * 100)}%` }}
                />
              </div>
              <p className={`mt-1 text-sm font-semibold ${lvl.text}`}>{lvl.label}</p>
            </>
          ) : (
            <p className="text-sm font-medium text-slate-500">Choisissez vos conditions pour voir l'estimation.</p>
          )}
        </div>
      </div>
    </article>
  );
}
