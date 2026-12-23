import React from "react";

export default function VotingResults({
  question,
  results,
  onPlayAgain,
  onFinishToRoulette,
  onBackToLobby,
}) {
  const { ranking, winners, maxVotes } = results;
  const winnerText = winners.map((w) => w.name).join(" y ");

  return (
    <div className="space-y-5 text-center">
      <div className="p-5 rounded-2xl bg-amber-100 border-2 border-amber-400 shadow-md">
        <div className="text-5xl mb-2" aria-hidden="true">🍺</div>
        {maxVotes > 0 ? (
          <>
            <div className="text-2xl sm:text-3xl font-black text-amber-950">{winnerText}</div>
            <div className="text-lg sm:text-xl font-bold text-red-600 mt-1">
              ¡Has sido el más votado! ¡Te toca pagar por ello!
            </div>
          </>
        ) : (
          <div className="text-xl font-bold text-slate-800">No hubo votos</div>
        )}
        <div className="text-xs text-slate-600 mt-2">Pregunta: {question}</div>
      </div>

      <div className="bg-white/85 rounded-2xl border p-4 text-left space-y-2">
        <h3 className="font-bold text-slate-700 mb-2">Recuento y rondas ganadas</h3>
        {ranking.map((player) => (
          <div
            key={player.id}
            className="flex justify-between items-center py-2 px-3 rounded-lg bg-slate-100"
          >
            <span className="font-semibold">{player.name}</span>
            <div className="flex items-center gap-3 text-sm">
              <span className="font-bold text-amber-700">
                {player.votes} {player.votes === 1 ? "voto" : "votos"}
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-950 font-bold">
                🏆 {player.roundWins}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={onPlayAgain}
          className="flex-1 min-w-[140px] py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold transition"
        >
          Jugar otra partida
        </button>
        <button
          onClick={onFinishToRoulette}
          className="flex-1 min-w-[140px] py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition"
        >
          Finalizar (Ruleta x3)
        </button>
        <button
          onClick={onBackToLobby}
          className="px-4 py-3 rounded-xl bg-slate-700 hover:bg-slate-800 text-white font-semibold transition"
        >
          Jugadores
        </button>
      </div>
    </div>
  );
}