import { useRef, useState } from "react";
import { ApiError, bestMoment, predict } from "./api.js";
import BestMoment from "./components/BestMoment.jsx";
import AttractionCard from "./components/AttractionCard.jsx";
import { ParkBanner } from "./components/illustrations.jsx";
import { BoltIcon, ClockIcon, FootprintIcon, TicketIcon } from "./components/SiteIcons.jsx";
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

  async function runPrediction(conditions) {
    setStatus("loading");
    setError("");
    setByAttraction({}); // jamais d'anciennes estimations présentées comme neuves

    // Valeurs conformes au contrat de POST /predict
    const payload = {
      day_of_week: conditions.day_of_week,
      hour: Number(conditions.hour),
      weather: conditions.weather,
      is_school_holiday: Number(conditions.is_school_holiday),
    };

    const body = await predict(payload);
    const received = Object.fromEntries(body.predictions.map((p) => [p.attraction_id, p.predicted_wait_time]));
    if (!ATTRACTIONS.every((a) => Number.isFinite(received[a.id]))) {
      throw new ApiError("server", "La réponse du service est incomplète. Réessayez.");
    }
    setByAttraction(received);
    setStatus("success");
  }

  // Un seul envoi à la fois, pour le formulaire comme pour « Meilleur moment ? »
  async function guarded(task) {
    if (busy.current) return;
    busy.current = true;
    try {
      await task();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Une erreur inattendue est survenue. Réessayez.");
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    return guarded(() => runPrediction(values));
  }

  function handleBestMoment() {
    return guarded(async () => {
      setStatus("loading");
      setError("");
      setByAttraction({});
      const { conditions: c } = await bestMoment();
      const next = {
        day_of_week: c.day_of_week,
        hour: String(c.hour),
        weather: c.weather,
        is_school_holiday: String(c.is_school_holiday),
      };
      setValues(next);
      await runPrediction(next);
      setTimeout(() => document.getElementById("results-title")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    });
  }

  return (
    <div className="min-h-screen text-slate-900">
      <header className="relative isolate overflow-hidden bg-jungle-950 text-white">
        <ParkBanner />
        <div className="absolute inset-0 bg-gradient-to-t from-jungle-950/70 via-jungle-950/10 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0d1f17] to-transparent" aria-hidden="true" />
        <div className="hero-in relative mx-auto max-w-5xl px-4 pb-36 pt-14 sm:pb-48 sm:pt-20">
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

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-10">
        <ul className="-mt-2 flex flex-wrap justify-center gap-3 text-sm font-bold text-jungle-950" aria-label="Informations pratiques">
          {[
            [ClockIcon, "Ouvert de 9 h à 20 h"],
            [FootprintIcon, "3 attractions"],
            [BoltIcon, "Estimation instantanée"],
          ].map(([Icon, label], i) => (
            <li key={label} className="chip-float flex items-center gap-2 rounded-full border-2 border-jungle-950 bg-amber-park px-4 py-1.5 shadow-[0_3px_0_#0d1f17]" style={{ animationDelay: `${i * 0.4}s` }}>
              <Icon />
              {label}
            </li>
          ))}
        </ul>

        <section aria-labelledby="form-title" className="ticket relative rounded-3xl border-4 border-amber-park bg-amber-50 p-5 shadow-[0_8px_0_#b9770e] sm:p-8">
          <h2 id="form-title" className="mb-6 flex items-center gap-3 text-2xl font-extrabold text-jungle-900">
            <TicketIcon />
            Votre visite
          </h2>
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
            <p className="rounded-2xl border-2 border-white/30 bg-white/90 p-4 font-semibold text-slate-800 shadow">Calcul des estimations…</p>
          )}
        </div>

        <section aria-labelledby="results-title">
          <h2 id="results-title" className="mb-5 text-2xl font-extrabold text-white drop-shadow">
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
          <p className="mt-6 rounded-xl border-2 border-amber-park bg-amber-50 p-3 text-sm font-medium text-amber-950">
            Ces durées sont des estimations calculées à partir de données fictives : elles ne garantissent
            pas l'attente réelle, qui peut varier.
          </p>
        </section>
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-10 text-sm text-stone-300">
        <span>Jurassic Wait, projet pédagogique. Aucune donnée personnelle n'est collectée.</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <BestMoment onClick={handleBestMoment} disabled={status === "loading"} />
      </footer>
    </div>
  );
}
