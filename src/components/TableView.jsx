function HistoryBadge({ result }) {
  const isWin = result === "W";
  return (
    <span
      className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold ${
        isWin ? "bg-sky-400/90 text-[#0f172a]" : "bg-red-400/90 text-[#1f1111]"
      }`}
    >
      {result}
    </span>
  );
}

/**
 * Таблица результатов в стиле Challonge.
 */
export default function TableView({ rows }) {
  return (
    <main className="min-w-0 flex-1 overflow-x-auto">
      <div className="px-4 py-6 md:px-8">
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-challonge-muted">
          Таблица
        </h2>
        <p className="mb-5 text-sm text-neutral-400">
          Позиции строятся по победам/поражениям, справа история матчей (W/L).
        </p>

        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-challonge-surface/95">
          <table className="w-full border-collapse text-left">
            <thead className="bg-[#222] text-xs font-semibold uppercase tracking-wider text-challonge-muted">
              <tr>
                <th className="px-6 py-3">Место</th>
                <th className="px-6 py-3">Имя участника</th>
                <th className="px-6 py-3">История матчей</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr className="border-t border-white/[0.08]">
                  <td colSpan={3} className="px-6 py-10 text-sm text-challonge-muted">
                    Пока нет сыгранных матчей.
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => (
                  <tr
                    key={row.name}
                    className={`border-t border-white/[0.08] ${
                      idx % 2 === 0 ? "bg-white/[0.02]" : ""
                    }`}
                  >
                    <td className="px-6 py-3 text-sm font-semibold text-neutral-100">
                      {row.place}
                    </td>
                    <td className="px-6 py-3 text-sm text-neutral-100">{row.name}</td>
                    <td className="px-6 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {row.history.length === 0 ? (
                          <span className="text-xs text-challonge-muted">—</span>
                        ) : (
                          row.history.map((res, i) => (
                            <HistoryBadge key={`${row.name}-${i}`} result={res} />
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
