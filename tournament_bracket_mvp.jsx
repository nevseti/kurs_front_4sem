import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function roundToPowerOfTwo(n) {
  return 2 ** Math.ceil(Math.log2(n));
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildBracket(players) {
  const size = roundToPowerOfTwo(players.length);
  const list = [...players, ...Array(size - players.length).fill(null)];

  let rounds = [];
  let current = [];

  for (let i = 0; i < list.length; i += 2) {
    current.push({ id: uid(), p1: list[i], p2: list[i + 1], s1: "", s2: "", winner: null });
  }

  rounds.push(current);

  while (current.length > 1) {
    const next = [];
    for (let i = 0; i < current.length; i += 2) {
      next.push({ id: uid(), p1: null, p2: null, s1: "", s2: "", winner: null });
    }
    rounds.push(next);
    current = next;
  }

  return rounds;
}

export default function App() {
  const [players, setPlayers] = useState([]);
  const [name, setName] = useState("");
  const [bracket, setBracket] = useState([]);
  const [hoverPlayer, setHoverPlayer] = useState(null);

  const matchRefs = useRef({});
  const playerRefs = useRef({});

  const addPlayer = () => {
    if (!name) return;
    setPlayers([...players, name]);
    setName("");
  };

  const create = () => {
    setBracket(buildBracket(shuffle(players)));
  };

  const updateScore = (r, m, field, value) => {
    const copy = JSON.parse(JSON.stringify(bracket));
    copy[r][m][field] = value;

    const match = copy[r][m];
    if (match.s1 !== "" && match.s2 !== "") {
      match.winner = Number(match.s1) > Number(match.s2) ? match.p1 : match.p2;

      if (copy[r + 1]) {
        const next = copy[r + 1][Math.floor(m / 2)];
        if (m % 2 === 0) next.p1 = match.winner;
        else next.p2 = match.winner;
      }
    }

    setBracket(copy);
  };

  const [lines, setLines] = useState([]);

  useEffect(() => {
    const newLines = [];

    bracket.forEach((round, r) => {
      if (!bracket[r + 1]) return;

      round.forEach((m, i) => {
        if (!m.winner) return;

        const from = playerRefs.current[`${r}-${i}-${m.winner}`];
        const nextMatch = bracket[r + 1][Math.floor(i / 2)];

        if (!from || !nextMatch) return;

        const isTop = i % 2 === 0;
        const targetPlayer = isTop ? nextMatch.p1 : nextMatch.p2;

        const to = playerRefs.current[`${r + 1}-${Math.floor(i / 2)}-${targetPlayer}`];

        if (from && to) {
          const f = from.getBoundingClientRect();
          const t = to.getBoundingClientRect();

          newLines.push({
            x1: f.right,
            y1: f.top + f.height / 2,
            x2: t.left,
            y2: t.top + t.height / 2
          });
        }
      });
    });

    setLines(newLines);
  }, [bracket]);

  return (
    <div className="bg-[#f7f7f5] text-[#1a1a1a] min-h-screen relative">

      {/* HEADER */}
      <div className="pt-20 pl-16 pr-32 pb-12">
        <h1 className="text-5xl font-light">Tournament</h1>

        <div className="mt-8 flex gap-6">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-transparent border-b border-black/20 outline-none"
            placeholder="player name"
          />
          <button onClick={addPlayer} className="hover:translate-x-1 transition">
            add →
          </button>
          <button onClick={create} className="hover:-translate-x-1 transition">
            generate
          </button>
        </div>

        {players.length > 0 && (
          <div className="mt-10 max-w-md">
            <div className="text-sm text-black/40 mb-3">
              players ({players.length})
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {players.map((p, i) => (
                <div key={i} className="border-b border-black/10 pb-1">
                  {p}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SVG LINES */}
      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
        {lines.map((l, i) => (
          <motion.line
            key={i}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="rgba(0,0,0,0.25)"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
          />
        ))}
      </svg>

      {/* BRACKET */}
      <div className="flex gap-40 px-24 pb-20">
        {bracket.map((round, rIndex) => (
          <div key={rIndex} style={{ marginTop: rIndex * 40 }}>
            {round.map((m, mIndex) => (
              <motion.div
                key={m.id}
                ref={(el) => (matchRefs.current[`${rIndex}-${mIndex}`] = el)}
                whileHover={{ scale: 1.03 }}
                className="mb-20"
              >
                <div className="text-xs text-black/40 mb-3">
                  match {mIndex + 1}
                </div>

                <div className="bg-white border border-black/5 px-4 py-3 w-56">

                  {/* PLAYER 1 */}
                  <div
                    ref={(el) => (playerRefs.current[`${rIndex}-${mIndex}-${m.p1}`] = el)}
                    onMouseEnter={() => setHoverPlayer(m.p1)}
                    onMouseLeave={() => setHoverPlayer(null)}
                    className={`flex justify-between items-center px-2 py-1 cursor-pointer transition ${m.winner === m.p1 ? "font-semibold" : "opacity-50"} ${hoverPlayer === m.p1 ? "bg-black/5" : ""}`}
                  >
                    <span>{m.p1 || "—"}</span>
                    <input
                      value={m.s1}
                      onChange={(e) => updateScore(rIndex, mIndex, "s1", e.target.value)}
                      className={`w-10 text-right bg-transparent outline-none border-b transition ${m.winner === m.p1 ? "border-black" : "border-black/20 focus:border-black"}`}
                    />
                  </div>

                  {/* PLAYER 2 */}
                  <div
                    ref={(el) => (playerRefs.current[`${rIndex}-${mIndex}-${m.p2}`] = el)}
                    onMouseEnter={() => setHoverPlayer(m.p2)}
                    onMouseLeave={() => setHoverPlayer(null)}
                    className={`flex justify-between items-center mt-2 px-2 py-1 cursor-pointer transition ${m.winner === m.p2 ? "font-semibold" : "opacity-50"} ${hoverPlayer === m.p2 ? "bg-black/5" : ""}`}
                  >
                    <span>{m.p2 || "—"}</span>
                    <input
                      value={m.s2}
                      onChange={(e) => updateScore(rIndex, mIndex, "s2", e.target.value)}
                      className={`w-10 text-right bg-transparent outline-none border-b transition ${m.winner === m.p2 ? "border-black" : "border-black/20 focus:border-black"}`}
                    />
                  </div>

                </div>
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
