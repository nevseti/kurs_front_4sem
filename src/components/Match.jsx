import { useState } from "react";
import { motion } from "framer-motion";
import ReportScoreModal from "./ReportScoreModal.jsx";

/**
 * Матч: до ввода результата — видна кнопка «сообщить счёт»;
 * после — рамка и подсветка победителя; по hover — правка и сброс (переоткрытие).
 */
export default function Match({
  match,
  matchIndex,
  displayIndex,
  roundIndex,
  phase = "setup",
  onReportScore,
  onResetMatch = () => {},
  hoverPlayer,
  setHoverPlayer,
  matchRef,
  playerRefs,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const setPlayerRef = (el, player) => {
    if (playerRefs.current && player) {
      playerRefs.current[`${roundIndex}-${matchIndex}-${player}`] = el;
    }
  };

  const playable = Boolean(match.p1 && match.p2);
  const canEdit = playable && phase === "running";
  const reported = Boolean(match.reported);
  const showInitialPencil = canEdit && !reported;

  const rowClass = (isP1) => {
    const pl = isP1 ? match.p1 : match.p2;
    const won = Boolean(pl && match.winner && match.winner === pl);
    const hasPlayer = Boolean(pl);
    if (!hasPlayer) return "flex min-h-[2.5rem] items-stretch text-neutral-600";
    if (won)
      return "flex min-h-[2.5rem] items-stretch bg-challonge-accent/10 font-semibold text-white";
    return "flex min-h-[2.5rem] items-stretch text-neutral-400";
  };

  const scoreBoxClass = (player) => {
    if (!reported) return "min-w-[2rem] rounded px-2 py-0.5 text-right text-xs tabular-nums text-challonge-muted";
    const won = match.winner === player;
    const base =
      "min-w-[2rem] rounded px-2 py-0.5 text-right text-xs tabular-nums transition-colors";
    if (won) {
      return `${base} border border-challonge-accent bg-challonge-accent/25 font-semibold text-white shadow-[inset_0_0_0_1px_rgba(255,140,66,0.35)]`;
    }
    return `${base} border border-white/15 text-neutral-500`;
  };

  const handleReset = () => {
    if (
      window.confirm(
        "Сбросить результат этого матча? Слот в следующем раунде будет очищен."
      )
    ) {
      onResetMatch(roundIndex, matchIndex);
    }
  };

  return (
    <>
      <motion.div
        ref={matchRef}
        whileHover={{ scale: 1.01 }}
        className="group/match relative mb-16 w-64"
      >
        <div className="mb-2 text-xs text-challonge-muted">
          Матч {displayIndex ?? matchIndex + 1}
        </div>

        <div
          className={`relative overflow-hidden rounded-lg border bg-[#2a2a2a] shadow-md ${
            modalOpen ? "border-challonge-accent/80" : "border-white/10"
          }`}
        >
          <div
            className={`divide-y divide-white/10 ${
              reported ? "m-1 rounded-md ring-1 ring-inset ring-white/25" : ""
            }`}
          >
            <div className={rowClass(true)}>
              <div className="flex w-9 shrink-0 items-center justify-center border-r border-white/10 bg-[#1a1a1a] text-xs font-medium tabular-nums text-challonge-muted">
                {match.seed1 ?? ""}
              </div>
              <div
                ref={(el) => setPlayerRef(el, match.p1)}
                onMouseEnter={() => match.p1 && setHoverPlayer(match.p1)}
                onMouseLeave={() => setHoverPlayer(null)}
                className={`flex min-w-0 flex-1 items-center justify-between gap-2 py-2 pl-2 ${
                  showInitialPencil ? "pr-10" : "pr-2"
                }`}
              >
                <span className="truncate text-sm">
                  {match.p1 || "—"}
                </span>
                <span className={scoreBoxClass(match.p1)}>
                  {match.s1 !== "" ? match.s1 : reported ? "—" : ""}
                </span>
              </div>
            </div>
            <div className={rowClass(false)}>
              <div className="flex w-9 shrink-0 items-center justify-center border-r border-white/10 bg-[#1a1a1a] text-xs font-medium tabular-nums text-challonge-muted">
                {match.seed2 ?? ""}
              </div>
              <div
                ref={(el) => setPlayerRef(el, match.p2)}
                onMouseEnter={() => match.p2 && setHoverPlayer(match.p2)}
                onMouseLeave={() => setHoverPlayer(null)}
                className={`flex min-w-0 flex-1 items-center justify-between gap-2 py-2 pl-2 ${
                  showInitialPencil ? "pr-10" : "pr-2"
                }`}
              >
                <span className="truncate text-sm">
                  {match.p2 || "—"}
                </span>
                <span className={scoreBoxClass(match.p2)}>
                  {match.s2 !== "" ? match.s2 : reported ? "—" : ""}
                </span>
              </div>
            </div>
          </div>

          {showInitialPencil ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-md bg-challonge-accent p-2 text-[#1a0f06] shadow hover:brightness-110"
              title="Сообщить счёт"
              aria-label="Сообщить счёт"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
              </svg>
            </button>
          ) : null}

          {reported && canEdit ? (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-end rounded-lg pr-1 opacity-0 transition-opacity duration-150 group-hover/match:pointer-events-auto group-hover/match:opacity-100">
              <div className="flex gap-1 rounded-md bg-[#1a1a1a]/95 p-1 shadow-lg ring-1 ring-white/10 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="rounded p-1.5 text-challonge-accent hover:bg-white/10"
                  title="Изменить результат"
                  aria-label="Изменить результат"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded p-1.5 text-neutral-300 hover:bg-white/10 hover:text-white"
                  title="Переоткрыть матч (сбросить результат)"
                  aria-label="Переоткрыть матч"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>

      <ReportScoreModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        p1={match.p1}
        p2={match.p2}
        initialS1={match.s1}
        initialS2={match.s2}
        initialWinner={match.winner}
        onSubmit={(payload) =>
          onReportScore(roundIndex, matchIndex, payload)
        }
      />
    </>
  );
}
