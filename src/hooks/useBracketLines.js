import { useState, useEffect } from "react";

/**
 * Вычисляет координаты линий между победителями матчей и следующими раундами.
 * Использует "локтевые" линии (горизонталь → вертикаль → горизонталь) как в классических турнирных сетках.
 */
export function useBracketLines(bracket, playerRefs, containerRef, layoutMeta) {
  const [lines, setLines] = useState([]);

  useEffect(() => {
    const container = containerRef?.current;
    if (!container) return;

    const newLines = [];
    const containerRect = container.getBoundingClientRect();

    const toLocal = (x, y) => ({
      x: x - containerRect.left,
      y: y - containerRect.top,
    });

    bracket.forEach((round, r) => {
      if (!bracket[r + 1]) return;

      round.forEach((m, i) => {
        if (!m.winner) return;

        const fromEl = playerRefs.current?.[`${r}-${i}-${m.winner}`];
        const nextMatch = bracket[r + 1][Math.floor(i / 2)];

        if (!fromEl || !nextMatch) return;

        const isTop = i % 2 === 0;
        const targetPlayer = isTop ? nextMatch.p1 : nextMatch.p2;

        const toEl =
          playerRefs.current?.[`${r + 1}-${Math.floor(i / 2)}-${targetPlayer}`];

        if (fromEl && toEl) {
          const f = fromEl.getBoundingClientRect();
          const t = toEl.getBoundingClientRect();

          const fromCenter = toLocal(f.right, f.top + f.height / 2);
          const toCenter = toLocal(t.left, t.top + t.height / 2);

          const midX = (fromCenter.x + toCenter.x) / 2;

          newLines.push({
            points: [
              fromCenter,
              { x: midX, y: fromCenter.y },
              { x: midX, y: toCenter.y },
              toCenter,
            ],
          });
        }
      });
    });

    setLines(newLines);
  }, [bracket, containerRef, layoutMeta]);

  return lines;
}
