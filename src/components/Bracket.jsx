import Round from "./Round.jsx";
import { getRoundTitle } from "../utils/bracket.js";

/**
 * Турнирная сетка с подписями раундов и вертикальным центрированием колонок.
 */
export default function Bracket({
  bracket,
  layoutMeta,
  setColumnTrackRef,
  phase,
  onReportScore,
  onResetMatch,
  hoverPlayer,
  setHoverPlayer,
  matchRefs,
  playerRefs,
}) {
  const total = bracket.length;

  // Предварительно считаем глобальные индексы матчей
  const offsets = [];
  let acc = 0;
  for (let i = 0; i < bracket.length; i++) {
    offsets.push(acc);
    acc += bracket[i].length;
  }

  return (
    <div className="flex gap-24 overflow-x-auto px-10 pb-20 md:gap-32 md:px-16">
      {bracket.map((round, rIndex) => (
        <Round
          key={rIndex}
          round={round}
          roundIndex={rIndex}
          baseMatchIndex={offsets[rIndex] ?? 0}
          roundTitle={getRoundTitle(rIndex, total)}
          layoutTops={layoutMeta?.tops}
          trackMinHeight={layoutMeta?.minHeights?.[rIndex]}
          innerTrackRef={setColumnTrackRef(rIndex)}
          phase={phase}
          onReportScore={onReportScore}
          onResetMatch={onResetMatch}
          hoverPlayer={hoverPlayer}
          setHoverPlayer={setHoverPlayer}
          matchRefs={matchRefs}
          playerRefs={playerRefs}
        />
      ))}
    </div>
  );
}
