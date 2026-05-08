import { useLayoutEffect, useRef, useState } from "react";

/**
 * Вертикально центрирует каждый матч раунда r>0 между двумя матчами раунда r-1
 * (центр матча по Y = середина между центрами пары родительских матчей).
 */
export function useBracketColumnLayout(bracket, matchRefs) {
  const columnTrackRefs = useRef([]);
  const matchRefsSynced = useRef(matchRefs);
  matchRefsSynced.current = matchRefs;

  const [layoutMeta, setLayoutMeta] = useState(null);

  useLayoutEffect(() => {
    if (!bracket?.length) {
      setLayoutMeta(null);
      return undefined;
    }

    let cancelled = false;
    let rafId = 0;

    const measureAndApply = () => {
      if (cancelled) return;

      const mrefs = matchRefsSynced.current;
      const R = bracket.length;
      const first = mrefs.current?.[`0-0`];

      let tracksReady = true;
      for (let r = 0; r < R; r++) {
        if (!columnTrackRefs.current[r]) tracksReady = false;
      }

      if (!tracksReady || !first) {
        rafId = requestAnimationFrame(measureAndApply);
        return;
      }

      const matchH = first.getBoundingClientRect().height;
      const centers = Array.from({ length: R }, () => []);

      for (let m = 0; m < bracket[0].length; m++) {
        const el = mrefs.current[`0-${m}`];
        if (!el) {
          rafId = requestAnimationFrame(measureAndApply);
          return;
        }
        const rect = el.getBoundingClientRect();
        centers[0][m] = rect.top + rect.height / 2;
      }

      for (let r = 1; r < R; r++) {
        for (let m = 0; m < bracket[r].length; m++) {
          const a = centers[r - 1][2 * m];
          const b = centers[r - 1][2 * m + 1];
          if (a != null && b != null) centers[r][m] = (a + b) / 2;
        }
      }

      const tops = {};
      const minHeights = Array(R).fill(0);

      for (let r = 0; r < R; r++) {
        const track = columnTrackRefs.current[r];
        if (!track) continue;
        const tr = track.getBoundingClientRect().top;
        let maxB = 0;

        for (let m = 0; m < bracket[r].length; m++) {
          const key = `${r}-${m}`;
          if (r === 0) {
            const el = mrefs.current[key];
            if (el) {
              const rect = el.getBoundingClientRect();
              maxB = Math.max(maxB, rect.bottom - tr);
            }
          } else {
            const cy = centers[r][m];
            if (cy == null) continue;
            tops[key] = Math.max(0, cy - tr - matchH / 2);
            maxB = Math.max(maxB, tops[key] + matchH);
          }
        }
        minHeights[r] = maxB + 32;
      }

      setLayoutMeta({ tops, minHeights });
    };

    measureAndApply();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [bracket]);

  const setColumnTrackRef = (roundIndex) => (el) => {
    if (el) columnTrackRefs.current[roundIndex] = el;
    else delete columnTrackRefs.current[roundIndex];
  };

  return { layoutMeta, setColumnTrackRef };
}
