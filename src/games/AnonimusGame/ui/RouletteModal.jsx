import React from "react";
import HowToPlayButton from "../../../ui/HowToPlayButton";

const COLORS = ["#ef4444", "#f59e0b", "#3b82f6"];

export default function RouletteModal({
  roulette,
  onSpin,
  onBackToLobby,
  backLabel = "Volver al lobby",
  title = "Ruleta Final — Top 3",
  description = "Al que le toque paga TRIPLE 🍺🍺🍺",
  candidateScoreLabel = "🏆",
  paymentLabel = "PAGA TRIPLE!",
  paymentEmoji = "🍺🍺🍺",
  disableBackWhileSpinning = false,
  disableAfterSpin = true,
  gameId,
}) {
  const { candidates, winnerId, spinning, spinDeg } = roulette;
  const spinDisabled = spinning || (disableAfterSpin && winnerId !== null);
  const n = Math.max(candidates.length, 1);
  const slice = 360 / n;

  const gradientStops = candidates
    .map((_, i) => `${COLORS[i % COLORS.length]} ${i * slice}deg ${(i + 1) * slice}deg`)
    .join(", ");

  const winner = candidates.find((c) => c.id === winnerId) ?? null;

  return (
    <div className="space-y-5 text-center bg-white/90 p-5 rounded-2xl border shadow-xl">
      <div className="flex items-start justify-between gap-3 text-left">
        <div>
          <h2 className="text-2xl font-black text-slate-900">{title}</h2>
          <p className="text-sm text-slate-600">{description}</p>
        </div>
        {gameId && <HowToPlayButton gameId={gameId} />}
      </div>

      <div className="relative mx-auto w-60 h-60 flex items-center justify-center">
        {/* Flecha superior */}
        <div className="absolute -top-3 z-20 text-3xl select-none">▼</div>

        <div
          className="w-full h-full rounded-full border-4 border-slate-900 shadow-lg relative overflow-hidden"
          style={{
            background: `conic-gradient(${gradientStops})`,
            transform: `rotate(${spinDeg}deg)`,
            transition: spinning ? "transform 2.6s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none",
          }}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
        {candidates.map((c, i) => (
          <span
            key={c.id}
            className="px-3 py-1 rounded-full text-white"
            style={{ backgroundColor: COLORS[i % COLORS.length] }}
          >
            {c.name} ({candidateScoreLabel} {c.roundWins})
          </span>
        ))}
      </div>

      {winner && !spinning && (
        <div className="p-4 rounded-2xl bg-red-100 border-2 border-red-500">
          <div className="text-4xl mb-1">{paymentEmoji}</div>
          <div className="text-2xl font-black text-red-700">
            ¡{winner.name} {paymentLabel}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onSpin}
          disabled={spinDisabled}
          className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-400 text-slate-950 font-black transition"
        >
          {spinning ? "Girando..." : winnerId !== null ? "Ruleta girada" : "Tirar ruleta"}
        </button>
        <button
          onClick={onBackToLobby}
          disabled={disableBackWhileSpinning && spinning}
          className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold transition disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {backLabel}
        </button>
      </div>
    </div>
  );
}