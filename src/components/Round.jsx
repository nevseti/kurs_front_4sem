import Match from "./Match.jsx";

/**
 * Колонка раунда: матчи r&gt;0 выравниваются по середине пары родительских матчей.
 */
export default function Round({
  round,
  roundIndex,
  baseMatchIndex = 0,
  roundTitle,
  layoutTops,
  trackMinHeight,
  innerTrackRef,
  phase,
  onReportScore,
  onResetMatch,
  hoverPlayer,
  setHoverPlayer,
  matchRefs,
  playerRefs,
}) {
  return (
    <div className="flex w-64 shrink-0 flex-col">
      <h3 className="mb-6 w-64 rounded-lg bg-challonge-surface/95 px-3 py-2 text-center text-xs font-semibold uppercase tracking-wider text-challonge-muted ring-1 ring-white/10 backdrop-blur-sm">
        {roundTitle}
      </h3>
      <div
        ref={innerTrackRef}
        className="relative w-64 shrink-0"
        style={
          trackMinHeight && trackMinHeight > 0
            ? { minHeight: trackMinHeight }
            : undefined
        }
      >
        {round.map((match, matchIndex) => {
          const topPx = layoutTops?.[`${roundIndex}-${matchIndex}`];
          const absolute = roundIndex > 0 && topPx !== undefined;
          const displayIndex = baseMatchIndex + matchIndex + 1;
          const matchEl = (
            <Match
              match={match}
              matchIndex={matchIndex}
              displayIndex={displayIndex}
              roundIndex={roundIndex}
              phase={phase}
              onReportScore={onReportScore}
              onResetMatch={onResetMatch}
              hoverPlayer={hoverPlayer}
              setHoverPlayer={setHoverPlayer}
              matchRef={(el) => {
                if (matchRefs.current) {
                  matchRefs.current[`${roundIndex}-${matchIndex}`] = el;
                }
              }}
              playerRefs={playerRefs}
            />
          );

          if (absolute) {
            return (
              <div
                key={match.id}
                className="absolute left-0 w-64"
                style={{ top: topPx }}
              >
                {matchEl}
              </div>
            );
          }

          return <div key={match.id}>{matchEl}</div>;
        })}
      </div>
    </div>
  );
}
