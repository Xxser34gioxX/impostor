import React from 'react';

export default function VotingRound({
  question,
  currentVoter,
  turnIndex,
  totalTurns,
  players,
  onVote,
}) {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
        <div className="text-xs uppercase tracking-wide text-amber-700 font-semibold">
          Turno {turnIndex + 1} de {totalTurns}
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 mt-1">{question}</h2>
        <p className="text-sm text-slate-600 mt-2">
          Le toca votar a: <span className="font-bold text-blue-600">{currentVoter?.name}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {players.map(player => (
          <button
            key={player.id}
            onClick={() => onVote(player.id)}
            className="p-4 rounded-xl bg-green-200 hover:bg-green-300 active:scale-95 transition shadow font-bold text-slate-900"
          >
            {player.name}
          </button>
        ))}
      </div>
    </div>
  );
}