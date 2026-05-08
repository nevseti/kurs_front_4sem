import { motion } from "framer-motion";

/**
 * SVG-линии, соединяющие победителей с матчами следующего раунда.
 * Классический "локтевой" стиль: горизонталь → вертикаль → горизонталь.
 */
export default function BracketLines({ lines }) {
  return (
    <svg className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-visible">
      {lines.map((line, i) => {
        const { points } = line;
        const d = points
          .map((p, j) => `${j === 0 ? "M" : "L"} ${p.x} ${p.y}`)
          .join(" ");

        return (
          <motion.path
            key={i}
            d={d}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.3 }}
          />
        );
      })}
    </svg>
  );
}
