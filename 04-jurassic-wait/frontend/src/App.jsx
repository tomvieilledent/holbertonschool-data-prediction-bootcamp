import { useRef, useState } from "react";
import { ApiError, predict } from "./api.js";
import AttractionCard from "./components/AttractionCard.jsx";
import { ParkBanner } from "./components/illustrations.jsx";
import PredictionForm from "./components/PredictionForm.jsx";
import { ATTRACTIONS } from "./constants.js";

const INITIAL = { day_of_week: "Saturday", hour: "14", weather: "Sunny", is_school_holiday: "0" };

export default function App() {
  const [values, setValues] = useState(INITIAL);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [byAttraction, setByAttraction] = useState({});
  const [error, setError] = useState("");
  const busy = useRef(false); // bloque les doubles envois avant même le re-rendu

  const bestId =
    status === "success"
      ? ATTRACTIONS.reduce((best, a) => (byAttraction[a.id] < byAttraction[best.id] ? a : best)).id
      : null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setStatus("loading");
    setError("");
    setByAttraction({}); // jamais d'anciennes estimations présentées comme neuves

    // Valeurs conformes au contrat de POST /predict
    const payload = {
      day_of_week: values.day_of_week,
      hour: Number(values.hour),
      weather: values.weather,
      is_school_holiday: Number(values.is_school_holiday),
    };

    try {
      const body = await predict(payload);
      const received = Object.fromEntries(body.predictions.map((p) => [p.attraction_id, p.predicted_wait_time]));
      if (!ATTRACTIONS.every((a) => Number.isFinite(received[a.id]))) {
        throw new ApiError("server", "La réponse du service est incomplète. Réessayez.");
      }
      setByAttraction(received);
      setStatus("success");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Une erreur inattendue est survenue. Réessayez.");
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }

  return (
    <div className="min-h-screen bg-stone-100 text-slate-900">
      <header className="relative isolate overflow-hidden bg-jungle-950 text-white">
        <ParkBanner />
        <div className="absolute inset-0 bg-gradient-to-t from-jungle-950/70 via-jungle-950/10 to-transparent" aria-hidden="true" />
        <div className="hero-in relative mx-auto max-w-5xl px-4 pb-16 pt-14 sm:pb-24 sm:pt-20">
          <p className="inline-block rounded-full bg-black/30 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-park backdrop-blur">
            Parc d'attractions Jurassic Wait
          </p>
          <h1 className="mt-4 text-4xl font-extrabold drop-shadow-lg sm:text-6xl">Préparez votre aventure</h1>
          <p className="mt-4 max-w-2xl text-base text-stone-100 drop-shadow sm:text-lg">
            Indiquez le jour, l'heure et la météo de votre visite : nous estimons le temps d'attente aux trois
            attractions du parc pour vous aider à choisir la plus calme.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <section aria-labelledby="form-title" className="relative z-10 -mt-14 rounded-2xl bg-white p-5 shadow-xl sm:-mt-20 sm:p-7">
          <h2 id="form-title" className="mb-5 text-xl font-bold text-jungle-900">Votre visite</h2>
          <PredictionForm values={values} onChange={setValues} onSubmit={handleSubmit} loading={status === "loading"} />
        </section>

        <div aria-live="polite">
          {status === "error" && (
            <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-900">
              <p className="font-semibold">Estimation impossible</p>
              <p className="mt-1 text-sm">{error}</p>
              <p className="mt-2 text-sm">Vos choix sont conservés : vous pouvez relancer l'estimation.</p>
            </div>
          )}
          {status === "loading" && (
            <p className="rounded-xl bg-white p-4 text-slate-700 shadow-sm">Calcul des estimations…</p>
          )}
        </div>

        <section aria-labelledby="results-title">
          <h2 id="results-title" className="mb-4 text-xl font-bold text-jungle-900">
            {status === "success" ? "Temps d'attente estimés" : "Nos trois attractions"}
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {ATTRACTIONS.map((a, i) => (
              <AttractionCard
                key={a.id}
                index={i}
                attraction={a}
                loading={status === "loading"}
                best={status === "success" && a.id === bestId}
                minutes={status === "success" ? byAttraction[a.id] : undefined}
              />
            ))}
          </div>
          <p className="mt-4 rounded-lg border border-amber-park/50 bg-amber-50 p-3 text-sm text-amber-950">
            Ces durées sont des estimations calculées à partir de données fictives : elles ne garantissent
            pas l'attente réelle, qui peut varier.
          </p>
        </section>
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-8 text-sm text-slate-500">
        Jurassic Wait, projet pédagogique. Aucune donnée personnelle n'est collectée.
      </footer>
    </div>
  );
}
