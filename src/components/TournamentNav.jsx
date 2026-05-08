/**
 * Боковая навигация турнира (в духе Challonge)
 */
export default function TournamentNav({ active, onSelect }) {
  const items = [
    { id: "bracket", label: "Сетка" },
    { id: "table", label: "Таблица" },
    { id: "participants", label: "Участники" },
  ];

  return (
    <aside className="w-full shrink-0 border-b border-white/[0.06] bg-challonge-surface/90 md:w-52 md:border-b-0 md:border-r">
      <nav className="flex flex-row gap-1 px-3 py-3 md:flex-col md:px-2 md:py-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition md:px-4 ${
              active === item.id
                ? "bg-white/10 text-white"
                : "text-challonge-muted hover:bg-white/5 hover:text-neutral-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
