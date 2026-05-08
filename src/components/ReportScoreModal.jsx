import { useEffect, useState } from "react";

/**
 * Панель «Сообщить счёт»: счёт не определяет победу — победитель выбирается отдельно (как в Dota).
 */
export default function ReportScoreModal({
  open,
  onClose,
  p1,
  p2,
  initialS1,
  initialS2,
  initialWinner,
  onSubmit,
}) {
  const [s1, setS1] = useState("");
  const [s2, setS2] = useState("");
  const [winner, setWinner] = useState(null);
  const [error, setError] = useState("");

  const isValidScore = (value) => /^\d*$/.test(value);

  const pickWinnerByScores = (left, right) => {
    const n1 = Number(left);
    const n2 = Number(right);
    if (Number.isNaN(n1) || Number.isNaN(n2) || n1 === n2) return null;
    return n1 > n2 ? p1 : p2;
  };

  useEffect(() => {
    if (!open) return;
    setS1(initialS1 ?? "");
    setS2(initialS2 ?? "");
    setError("");
    const suggested = pickWinnerByScores(initialS1 ?? "", initialS2 ?? "");
    let w =
      initialWinner && (initialWinner === p1 || initialWinner === p2)
        ? initialWinner
        : suggested;

    setWinner(w);
  }, [open, p1, p2, initialS1, initialS2, initialWinner]);

  if (!open) return null;

  const canSubmit = winner === p1 || winner === p2;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidScore(s1) || !isValidScore(s2)) {
      setError("Счёт должен содержать только неотрицательные целые числа.");
      return;
    }
    if (!canSubmit) return;
    onSubmit({ s1, s2, winner });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-score-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/65 backdrop-blur-[2px]"
        aria-label="Закрыть"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#2a2a2a] shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/10 px-6 py-4">
          <h2 id="report-score-title" className="text-lg font-bold italic text-white">
            Сообщить счёт
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-challonge-muted hover:bg-white/10 hover:text-white"
            aria-label="Закрыть"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5">
          <div className="rounded-lg border border-white/10 bg-[#222]">
            <div className="grid grid-cols-[1fr_auto] gap-2 border-b border-white/10 px-4 py-2 text-xs font-medium uppercase tracking-wide text-challonge-muted">
              <span>Участник</span>
              <span className="text-right">Счёт</span>
            </div>
            <div className="divide-y divide-white/10">
              <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
                <span className="flex-1 truncate text-sm text-neutral-200">{p1}</span>
                <input
                  value={s1}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!isValidScore(val)) {
                      setError("Допустимы только цифры 0-9.");
                      return;
                    }
                    setError("");
                    setS1(val);
                    setWinner(pickWinnerByScores(val, s2));
                  }}
                  className="challonge-input w-20 text-right tabular-nums"
                  placeholder="—"
                  inputMode="numeric"
                />
              </label>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
                <span className="flex-1 truncate text-sm text-neutral-200">{p2}</span>
                <input
                  value={s2}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!isValidScore(val)) {
                      setError("Допустимы только цифры 0-9.");
                      return;
                    }
                    setError("");
                    setS2(val);
                    setWinner(pickWinnerByScores(s1, val));
                  }}
                  className="challonge-input w-20 text-right tabular-nums"
                  placeholder="—"
                  inputMode="numeric"
                />
              </label>
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-sm font-bold italic text-white">
              Выберите победителя
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setWinner(p1)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  winner === p1
                    ? "border-challonge-accent bg-challonge-accent/25 text-challonge-accent"
                    : "border-white/15 text-neutral-300 hover:border-white/25"
                }`}
              >
                {p1}
              </button>
              <button
                type="button"
                onClick={() => setWinner(p2)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  winner === p2
                    ? "border-challonge-accent bg-challonge-accent/25 text-challonge-accent"
                    : "border-white/15 text-neutral-300 hover:border-white/25"
                }`}
              >
                {p2}
              </button>
            </div>
            <p className="mt-2 text-xs text-challonge-muted">
              Счёт для отображения; победитель определяется только вашим выбором.
            </p>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="challonge-btn-primary mt-8 w-full !py-3.5 text-base disabled:cursor-not-allowed disabled:opacity-40"
          >
            Отправить результат
          </button>
          {error ? (
            <p className="mt-3 text-sm text-red-300">{error}</p>
          ) : null}
        </form>
      </div>
    </div>
  );
}
