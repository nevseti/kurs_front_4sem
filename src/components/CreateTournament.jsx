import { useState } from "react";

/**
 * Упрощённое создание турнира (MVP) — визуально в духе Challonge, без лишних полей.
 */
export default function CreateTournament({ onCreate }) {
  const [tournamentName, setTournamentName] = useState("");
  const [game, setGame] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = tournamentName.trim();
    if (!name) return;
    onCreate({
      name,
      game: game.trim(),
      description: description.trim(),
    });
  };

  return (
    <div className="min-h-screen challonge-dots bg-challonge-bg text-white">
      <div className="mx-auto max-w-3xl px-6 pb-16 pt-14 md:px-10">
        <header className="mb-10">
          <h1 className="text-4xl font-bold italic tracking-tight text-white md:text-5xl">
            Новый турнир
          </h1>
          <div className="mt-3 h-0.5 w-24 rounded-full bg-challonge-accent" />
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-xl border border-white/[0.06] bg-challonge-surface shadow-lg">
            <div className="border-b border-white/[0.06] px-6 py-3">
              <h2 className="text-xs font-medium uppercase tracking-wider text-challonge-muted">
                Общая информация
              </h2>
            </div>
            <div className="space-y-6 p-6">
              <FormRow label="Название турнира" required>
                <input
                  type="text"
                  value={tournamentName}
                  onChange={(e) => setTournamentName(e.target.value)}
                  placeholder="Например, Вечерний кубок"
                  className="challonge-input w-full"
                  autoFocus
                  aria-required="true"
                />
              </FormRow>
              <FormRow label="Описание">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Кратко о турнире (необязательно)"
                  rows={4}
                  className="challonge-input w-full resize-y min-h-[100px]"
                />
              </FormRow>
            </div>
          </section>

          <section className="rounded-xl border border-white/[0.06] bg-challonge-surface shadow-lg">
            <div className="border-b border-white/[0.06] px-6 py-3">
              <h2 className="text-xs font-medium uppercase tracking-wider text-challonge-muted">
                Информация об игре
              </h2>
            </div>
            <div className="space-y-6 p-6">
              <FormRow label="Игра">
                <input
                  type="text"
                  value={game}
                  onChange={(e) => setGame(e.target.value)}
                  placeholder="Например, Dota 2, шахматы…"
                  className="challonge-input w-full"
                />
              </FormRow>
              <FormRow label="Формат" required>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center rounded-lg border border-challonge-accent/40 bg-challonge-accent/15 px-4 py-2 text-sm font-medium text-challonge-accent">
                    Single Elimination
                  </span>
                  <span className="text-sm text-challonge-muted">
                    На выбывание; один проигрыш — вылет из турнира
                  </span>
                </div>
              </FormRow>
            </div>
          </section>

          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <button type="submit" className="challonge-btn-primary">
              Создать турнир
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormRow({ label, required, children }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,200px)_1fr] sm:gap-8 sm:items-start">
      <label className="text-sm font-medium text-neutral-200 sm:pt-2.5">
        {label}
        {required ? (
          <span className="ml-0.5 text-challonge-accent" aria-hidden>
            *
          </span>
        ) : null}
      </label>
      <div>{children}</div>
    </div>
  );
}
