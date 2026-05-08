import { useEffect, useRef, useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import {
  applyMatchResult,
  buildBracket,
  replacePlayerNameInBracket,
  resetMatchResult,
  shuffle,
  uid,
} from "./utils/bracket.js";
import { useBracketLines } from "./hooks/useBracketLines.js";
import { useBracketColumnLayout } from "./hooks/useBracketColumnLayout.js";
import CreateTournament from "./components/CreateTournament.jsx";
import TournamentNav from "./components/TournamentNav.jsx";
import ParticipantsPanel from "./components/ParticipantsPanel.jsx";
import Bracket from "./components/Bracket.jsx";
import BracketLines from "./components/BracketLines.jsx";
import TableView from "./components/TableView.jsx";

const STORAGE_KEY = "tournament_mvp_state_v1";

export default function App() {
  const [tournament, setTournament] = useState(null);
  const [activeView, setActiveView] = useState("participants");
  const [phase, setPhase] = useState("setup"); // setup | running | finished
  const [finalResults, setFinalResults] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [newName, setNewName] = useState("");
  const [bracket, setBracket] = useState([]);
  const [hoverPlayer, setHoverPlayer] = useState(null);

  const matchRefs = useRef({});
  const playerRefs = useRef({});
  const containerRef = useRef(null);

  const layoutBracket =
    activeView === "bracket" && bracket.length > 0 ? bracket : [];

  const { layoutMeta, setColumnTrackRef } = useBracketColumnLayout(
    layoutBracket,
    matchRefs
  );

  const lines = useBracketLines(
    bracket,
    playerRefs,
    containerRef,
    layoutMeta
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.tournament) setTournament(saved.tournament);
      if (Array.isArray(saved?.participants)) setParticipants(saved.participants);
      if (Array.isArray(saved?.bracket)) setBracket(saved.bracket);
      if (saved?.activeView) setActiveView(saved.activeView);
      if (saved?.phase) setPhase(saved.phase);
      if (Array.isArray(saved?.finalResults) || saved?.finalResults === null) {
        setFinalResults(saved.finalResults);
      }
    } catch {
      // ignore broken saved data
    }
  }, []);

  useEffect(() => {
    const snapshot = {
      tournament,
      activeView,
      phase,
      finalResults,
      participants,
      bracket,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore storage quota errors
    }
  }, [tournament, activeView, phase, finalResults, participants, bracket]);

  const clearBracket = () => setBracket([]);

  const addParticipant = () => {
    const name = newName.trim();
    if (!name) return;
    setParticipants((prev) => [...prev, { id: uid(), name }]);
    setNewName("");
    clearBracket();
  };

  const removeParticipant = (id) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    clearBracket();
  };

  const renameParticipant = (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    let oldNameForBracket = null;
    setParticipants((prev) => {
      const prevEntry = prev.find((p) => p.id === id);
      if (!prevEntry || prevEntry.name === trimmed) return prev;
      oldNameForBracket = prevEntry.name;
      return prev.map((p) =>
        p.id === id ? { ...p, name: trimmed } : p
      );
    });
    if (oldNameForBracket !== null) {
      setBracket((b) =>
        b.length
          ? replacePlayerNameInBracket(b, oldNameForBracket, trimmed)
          : b
      );
    }
  };

  const reorderParticipants = (activeId, overId) => {
    setBracket([]);
    setParticipants((prev) => {
      const oldIndex = prev.findIndex((p) => p.id === activeId);
      const newIndex = prev.findIndex((p) => p.id === overId);
      if (oldIndex < 0 || newIndex < 0) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const shuffleSeeds = () => {
    setParticipants((prev) =>
      prev.length < 2 ? prev : shuffle([...prev])
    );
    clearBracket();
  };

  const generateBracket = () => {
    if (participants.length < 2) return;
    setBracket(buildBracket(participants.map((p) => p.name)));
    setActiveView("bracket");
    setPhase("setup");
    setFinalResults(null);
  };

  const submitMatchResult = (r, m, payload) => {
    setBracket((prev) => applyMatchResult(prev, r, m, payload));
  };

  const resetMatch = (r, m) => {
    setBracket((prev) => resetMatchResult(prev, r, m));
  };

  const startTournament = () => {
    if (!bracket.length) return;
    setPhase("running");
    setFinalResults(null);
  };

  const finishTournament = () => {
    if (!bracket.length) return;
    // Подсчитываем wins / losses
    const stats = new Map();
    const touch = (name) => {
      if (!name) return null;
      if (!stats.has(name)) stats.set(name, { name, wins: 0, losses: 0 });
      return stats.get(name);
    };
    bracket.forEach((round) => {
      round.forEach((m) => {
        if (!m.p1 || !m.p2 || !m.winner) return;
        const winner = m.winner;
        const loser = winner === m.p1 ? m.p2 : m.p1;
        const sw = touch(winner);
        const sl = touch(loser);
        if (sw) sw.wins += 1;
        if (sl) sl.losses += 1;
      });
    });
    const list = Array.from(stats.values()).sort(
      (a, b) => b.wins - a.wins || a.losses - b.losses
    );
    setFinalResults(list);
    setPhase("finished");
  };

  const newTournament = () => {
    if (
      !window.confirm(
        "Создать новый турнир? Текущая сетка и результаты будут очищены."
      )
    ) {
      return;
    }
    setTournament(null);
    setActiveView("participants");
    setPhase("setup");
    setFinalResults(null);
    setParticipants([]);
    setNewName("");
    setBracket([]);
    setHoverPlayer(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // no-op
    }
  };

  const tableRows = (() => {
    const stats = new Map();
    const touch = (name) => {
      if (!name) return null;
      if (!stats.has(name)) stats.set(name, { name, wins: 0, losses: 0, history: [] });
      return stats.get(name);
    };

    participants.forEach((p) => touch(p.name));

    bracket.forEach((round) => {
      round.forEach((m) => {
        if (!m.p1 || !m.p2 || !m.winner) return;
        const winner = m.winner;
        const loser = winner === m.p1 ? m.p2 : m.p1;
        const sw = touch(winner);
        const sl = touch(loser);
        if (sw) {
          sw.wins += 1;
          sw.history.push("W");
        }
        if (sl) {
          sl.losses += 1;
          sl.history.push("L");
        }
      });
    });

    const sorted = Array.from(stats.values()).sort(
      (a, b) =>
        b.wins - a.wins ||
        a.losses - b.losses ||
        a.name.localeCompare(b.name, "ru")
    );

    let prev = null;
    let rank = 0;
    return sorted.map((row, idx) => {
      if (!prev || prev.wins !== row.wins || prev.losses !== row.losses) {
        rank = idx + 1;
      }
      prev = row;
      return { ...row, place: rank };
    });
  })();

  if (!tournament) {
    return <CreateTournament onCreate={setTournament} />;
  }

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-challonge-bg text-white challonge-dots"
    >
      <header className="border-b border-white/[0.06] bg-challonge-surface/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-bold italic tracking-tight text-white md:text-3xl">
              {tournament.name}
            </h1>
            <div className="mt-2 h-0.5 w-16 rounded-full bg-challonge-accent" />
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-challonge-muted">
            {tournament.game ? (
              <span>
                Игра:{" "}
                <span className="font-medium text-neutral-200">
                  {tournament.game}
                </span>
              </span>
            ) : null}
            <span>
              Формат:{" "}
              <span className="font-medium text-neutral-200">
                Single Elimination
              </span>
            </span>
            {bracket.length ? (
              <span className="inline-flex items-center gap-2">
                Статус:{" "}
                <span className="font-medium text-neutral-200">
                  {phase === "setup"
                    ? "Ожидает старта"
                    : phase === "running"
                      ? "Идёт"
                      : "Завершён"}
                </span>
              </span>
            ) : null}
            <button
              type="button"
              onClick={newTournament}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-white/10"
            >
              Новый турнир
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-140px)] w-full flex-col md:flex-row">
        <TournamentNav active={activeView} onSelect={setActiveView} />
        {activeView === "participants" ? (
          <ParticipantsPanel
            participants={participants}
            newName={newName}
            setNewName={setNewName}
            onAdd={addParticipant}
            onRemove={removeParticipant}
            onRename={renameParticipant}
            onReorder={reorderParticipants}
            onShuffleSeeds={shuffleSeeds}
            onGenerateBracket={generateBracket}
            bracketExists={bracket.length > 0}
          />
        ) : activeView === "table" ? (
          <TableView rows={tableRows} />
        ) : (
          <main className="min-w-0 flex-1 overflow-x-auto">
            <div className="px-4 py-6 md:px-8">
              <p className="mb-4 max-w-2xl text-sm text-challonge-muted">
                Участники с посевом 1…N; при числе не кратном степени двойки
                свободные слоты дают бай верхним сидам. Нажмите оранжевый
                карандаш, введите счёт (по желанию) и{" "}
                <span className="font-medium text-neutral-300">
                  выберите победителя
                </span>
                — он продвинется дальше.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <button
                  type="button"
                  onClick={startTournament}
                  disabled={!bracket.length || phase === "running"}
                  className="rounded-lg border border-challonge-accent/60 bg-challonge-accent/15 px-4 py-2 font-semibold text-challonge-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Начать турнир
                </button>
                <button
                  type="button"
                  onClick={finishTournament}
                  disabled={!bracket.length || phase !== "running"}
                  className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 font-medium text-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Завершить турнир
                </button>
              </div>
            </div>
            <BracketLines lines={lines} />
            <Bracket
              bracket={bracket}
              layoutMeta={layoutMeta}
              setColumnTrackRef={setColumnTrackRef}
              phase={phase}
              onReportScore={submitMatchResult}
              onResetMatch={resetMatch}
              hoverPlayer={hoverPlayer}
              setHoverPlayer={setHoverPlayer}
              matchRefs={matchRefs}
              playerRefs={playerRefs}
            />
            {bracket.length === 0 ? (
              <div className="px-8 pb-12 text-sm text-challonge-muted">
                Сетка ещё не создана. Перейдите в «Участники» и нажмите
                «Сгенерировать сетку».
              </div>
            ) : null}
            {phase === "finished" && finalResults && finalResults.length ? (
              <section className="mx-auto mb-10 mt-4 max-w-5xl px-8">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-challonge-muted">
                  Final Results
                </h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {finalResults.slice(0, 3).map((p, idx) => {
                    const style =
                      idx === 0
                        ? "border-yellow-300/60 bg-gradient-to-br from-yellow-500/20 to-yellow-900/20 text-yellow-200"
                        : idx === 1
                          ? "border-slate-200/50 bg-gradient-to-br from-slate-300/15 to-slate-700/20 text-slate-100"
                          : "border-orange-300/55 bg-gradient-to-br from-orange-500/20 to-orange-900/20 text-orange-200";
                    const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉";
                    const place = idx === 0 ? "1ST" : idx === 1 ? "2ND" : "3RD";
                    return (
                      <div
                        key={p.name}
                        className={`rounded-xl border p-4 shadow-lg ring-1 ring-white/10 ${style}`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <div className="text-2xl" aria-hidden>
                            {medal}
                          </div>
                          <div className="rounded-full border border-white/25 px-2 py-0.5 text-xs font-bold">
                            {place}
                          </div>
                        </div>
                        <div className="text-lg font-semibold text-white">{p.name}</div>
                        <div className="mt-1 text-sm text-neutral-200">
                          Счёт серии: {p.wins}-{p.losses}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </main>
        )}
      </div>
    </div>
  );
}
