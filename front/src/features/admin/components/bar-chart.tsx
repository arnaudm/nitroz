// Un graphique en barres, décoratif : son résumé en texte le dit à sa place
export function BarChart({
  bars,
  summary,
}: {
  bars: { key: string; count: number; title: string }[];
  summary: string;
}) {
  const max = Math.max(1, ...bars.map((b) => b.count));
  return (
    <figure className="flex flex-col gap-2">
      <div aria-hidden="true" className="flex h-24 items-end gap-0.5">
        {bars.map((b) => (
          <span
            key={b.key}
            title={b.title}
            className="min-w-0 flex-1 rounded-t-sm bg-accent"
            style={{ height: `${Math.max(2, (100 * b.count) / max)}%` }}
          />
        ))}
      </div>
      <figcaption className="text-xs text-muted">{summary}</figcaption>
    </figure>
  );
}
