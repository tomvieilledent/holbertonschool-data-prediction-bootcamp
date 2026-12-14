/** Lien discret du pied de page : règle le formulaire sur le meilleur combo et lance l'estimation. */
export default function BestMoment({ onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="text-xs text-stone-400 underline decoration-dotted underline-offset-4 transition hover:text-amber-park focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-park disabled:cursor-wait disabled:opacity-60"
    >
      Meilleur moment ?
    </button>
  );
}
