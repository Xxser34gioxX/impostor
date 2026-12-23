import React from "react";

const COLORS = ["#ef4444", "#f59e0b", "#3b82f6"];

export default function RouletteModal({ roulette, onSpin, onBackToLobby }) {
  const { candidates, winnerId, spinning, spinDeg } = roulette;
  const n = Math.max(candidates.length, 1);
  const slice = 360 / n;

  const gradientStops = candidates
    .map((_, i) => `${COLORS[i % COLORS.length]} ${i * slice}deg ${(i + 1) * slice}deg`)
    .join(", ");

  const winner = candidates.find((c) => c.id === winnerId) ?? null;

  return (
    <div className="space-y-5 text-center bg-white/90 p-5 rounded-2xl border shadow-xl">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Ruleta Final — Top 3</h2>
        <p className="text-sm text-slate-600">Al que le toque paga TRIPLE 🍺🍺🍺</p>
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
            {c.name} (🏆 {c.roundWins})
          </span>
        ))}
      </div>

      {winner && !spinning && (
        <div className="p-4 rounded-2xl bg-red-100 border-2 border-red-500">
          <div className="text-4xl mb-1">🍺🍺🍺</div>
          <div className="text-2xl font-black text-red-700">¡{winner.name} PAGA TRIPLE!</div>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onSpin}
          disabled={spinning}
          className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-400 text-slate-950 font-black transition"
        >
          {spinning ? "Girando..." : "Tirar ruleta"}
        </button>
        <button
          onClick={onBackToLobby}
          className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold transition"
        >
          Volver al lobby
        </button>
      </div>
    </div>
  );
}