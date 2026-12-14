import { useState } from "react";
import { bestMoment } from "../api.js";
import { DAYS, WEATHERS } from "../constants.js";

/** Lien discret du pied de page : règle le formulaire sur le meilleur combo calculé par le modèle. */
export default function BestMoment({ onApply }) {
  const [state, setState] = useState({ status: "idle", message: "" });

  async function apply() {
    if (state.status === "loading") return;
    setState({ status: "loading", message: "" });
    try {
      const { conditions: c } = await bestMoment();
      onApply(c);
      const day = DAYS.find((d) => d.value === c.day_of_week)?.label.toLowerCase();
      const weather = WEATHERS.find((w) => w.value === c.weather)?.label.toLowerCase();
      setState({
        status: "success",
        message: `Meilleur moment appliqué : ${day}, ${c.hour} h, ${weather}, ${c.is_school_holiday ? "pendant" : "hors"} vacances.`,
      });
    } catch (e) {
      setState({ status: "error", message: e.message });
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={apply}
        disabled={state.status === "loading"}
        className="text-xs text-stone-400 underline decoration-dotted underline-offset-4 transition hover:text-amber-park focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-park disabled:cursor-wait"
      >
        {state.status === "loading" ? "Calcul…" : "Meilleur moment ?"}
      </button>
      <span role="status" aria-live="polite" className={`ml-2 text-xs ${state.status === "error" ? "text-red-300" : "text-amber-park"}`}>
        {state.message}
      </span>
    </>
  );
}
