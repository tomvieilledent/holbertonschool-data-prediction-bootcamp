import { DAYS, WEATHERS } from "../constants.js";

const ring = "focus-within:ring-2 focus-within:ring-amber-park focus-within:ring-offset-1";

export default function PredictionForm({ values, onChange, onSubmit, loading }) {
  const set = (name, value) => onChange({ ...values, [name]: value });
  const holiday = values.is_school_holiday === "1";

  return (
    <form onSubmit={onSubmit} aria-busy={loading} className="space-y-6">
      <fieldset disabled={loading} className="space-y-6 disabled:opacity-70">
        <div>
          <legend className="text-sm font-semibold text-slate-700">Jour de la visite</legend>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {DAYS.map((d) => (
              <label key={d.value} className={`relative cursor-pointer ${ring} rounded-lg`}>
                <input
                  type="radio"
                  name="day_of_week"
                  value={d.value}
                  aria-label={d.label}
                  checked={values.day_of_week === d.value}
                  onChange={() => set("day_of_week", d.value)}
                  className="peer sr-only"
                />
                <span className="block rounded-lg border border-jungle-700/25 bg-white px-2 py-2 text-center text-sm font-medium text-slate-700 transition hover:border-jungle-700 peer-checked:border-jungle-900 peer-checked:bg-jungle-900 peer-checked:text-white">
                  <span aria-hidden="true">{d.label.slice(0, 3)}.</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="hour" className="flex items-baseline justify-between text-sm font-semibold text-slate-700">
            Heure d'arrivée
            <output htmlFor="hour" className="text-2xl font-extrabold tabular-nums text-jungle-900">
              {values.hour} h
            </output>
          </label>
          <input
            id="hour"
            type="range"
            min="9"
            max="20"
            step="1"
            value={values.hour}
            onChange={(e) => set("hour", e.target.value)}
            className="mt-2 h-2 w-full cursor-pointer accent-jungle-900"
          />
          <div className="mt-1 flex justify-between text-xs text-slate-500" aria-hidden="true">
            <span>9 h</span>
            <span>20 h</span>
          </div>
        </div>

        <div>
          <legend className="text-sm font-semibold text-slate-700">Météo</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WEATHERS.map((w) => (
              <label key={w.value} className={`relative cursor-pointer ${ring} rounded-xl`}>
                <input
                  type="radio"
                  name="weather"
                  value={w.value}
                  checked={values.weather === w.value}
                  onChange={() => set("weather", w.value)}
                  className="peer sr-only"
                />
                <span className="flex flex-col items-center gap-1 rounded-xl border border-jungle-700/25 bg-white px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-jungle-700 peer-checked:border-jungle-900 peer-checked:bg-jungle-900 peer-checked:text-white">
                  <span className="text-2xl" aria-hidden="true">{w.icon}</span>
                  {w.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-jungle-700/20 bg-stone-50 px-4 py-3">
          <span id="holiday-label" className="text-sm font-semibold text-slate-700">Vacances scolaires</span>
          <button
            type="button"
            role="switch"
            aria-checked={holiday}
            aria-labelledby="holiday-label"
            onClick={() => set("is_school_holiday", holiday ? "0" : "1")}
            className={`relative h-7 w-12 rounded-full transition focus:outline-none focus:ring-2 focus:ring-amber-park focus:ring-offset-2 ${
              holiday ? "bg-jungle-900" : "bg-slate-300"
            }`}
          >
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${holiday ? "left-[1.375rem]" : "left-0.5"}`} />
            <span className="sr-only">{holiday ? "Oui" : "Non"}</span>
          </button>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-jungle-900 px-6 py-3.5 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-jungle-700
                   focus:outline-none focus:ring-2 focus:ring-amber-park focus:ring-offset-2 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {loading ? "Calcul des estimations…" : "Estimer les temps d'attente"}
      </button>
    </form>
  );
}
