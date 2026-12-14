import { DAYS, HOURS, WEATHERS } from "../constants.js";

const fieldClass =
  "mt-1 block w-full rounded-lg border border-jungle-700/40 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm " +
  "focus:border-amber-park focus:outline-none focus:ring-2 focus:ring-amber-park/60 disabled:opacity-60";

export default function PredictionForm({ values, onChange, onSubmit, loading }) {
  const set = (name) => (event) => onChange({ ...values, [name]: event.target.value });

  return (
    <form onSubmit={onSubmit} className="space-y-5" aria-busy={loading}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Jour de la visite
          <select className={fieldClass} value={values.day_of_week} onChange={set("day_of_week")} disabled={loading}>
            {DAYS.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Heure d'arrivée
          <select className={fieldClass} value={values.hour} onChange={set("hour")} disabled={loading}>
            {HOURS.map((h) => (
              <option key={h} value={h}>{h} h</option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Météo
          <select className={fieldClass} value={values.weather} onChange={set("weather")} disabled={loading}>
            {WEATHERS.map((w) => (
              <option key={w.value} value={w.value}>{w.label}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Vacances scolaires
          <select
            className={fieldClass}
            value={values.is_school_holiday}
            onChange={set("is_school_holiday")}
            disabled={loading}
          >
            <option value="0">Non</option>
            <option value="1">Oui</option>
          </select>
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-jungle-900 px-5 py-3 text-base font-semibold text-white shadow transition
                   hover:bg-jungle-700 focus:outline-none focus:ring-2 focus:ring-amber-park focus:ring-offset-2
                   disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {loading ? "Calcul des estimations…" : "Estimer les temps d'attente"}
      </button>
    </form>
  );
}
