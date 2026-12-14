export default function AttractionCard({ attraction, minutes }) {
  const hasResult = typeof minutes === "number";
  return (
    <article className="flex flex-col rounded-2xl border border-jungle-700/20 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-bold text-jungle-900">{attraction.name}</h3>
      <p className="mt-1 flex-1 text-sm text-slate-600">{attraction.description}</p>
      <p className="mt-4 text-3xl font-extrabold text-jungle-900" aria-live="polite">
        {hasResult ? (
          <>
            ≈ {Math.round(minutes)} <span className="text-base font-semibold text-slate-600">min</span>
          </>
        ) : (
          <span className="text-base font-medium text-slate-500">Estimation à venir</span>
        )}
      </p>
    </article>
  );
}
