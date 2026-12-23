import React, { useState } from "react";
import HowToPlayButton from "../../../ui/HowToPlayButton";

const MIN_PLAYERS = 3;

function createPlayers(count = 4) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Jugador ${i + 1}`,
    roundWins: 0,
  }));
}

export default function VotingLobby({
  onBack,
  onStartGame,
  spicyMode,
  onSpicyModeChange,
}) {
  const [players, setPlayers] = useState(() => createPlayers(4));

  function addPlayer() {
    setPlayers((prev) => {
      const nextId = prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1;
      return [...prev, { id: nextId, name: `Jugador ${nextId}`, roundWins: 0 }];
    });
  }

  function removePlayer(id) {
    setPlayers((prev) => (prev.length > MIN_PLAYERS ? prev.filter((p) => p.id !== id) : prev));
  }

  function updateName(id, name) {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  }

  return (
    <div className="space-y-4 bg-white/80 p-4 rounded-2xl border shadow">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-bold text-lg">Configurar jugadores</h2>
          <p className="text-xs text-slate-500">Mínimo {MIN_PLAYERS} jugadores.</p>
        </div>
        <div className="flex gap-2">
          <HowToPlayButton gameId="votacion" />
          <button
            onClick={onBack}
            className="px-3 py-2 rounded-lg bg-slate-800 text-white text-sm"
          >
            Inicio
          </button>
        </div>
      </div>

      <div className="space-y-2 max-h-72 overflow-auto pr-1">
        {players.map((p) => (
          <div key={p.id} className="flex items-center gap-2">
            <input
              value={p.name}
              onChange={(e) => updateName(p.id, e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-blue-100 font-semibold text-slate-900"
              placeholder={`Jugador ${p.id}`}
            />
            {players.length > MIN_PLAYERS && (
              <button
                onClick={() => removePlayer(p.id)}
                className="px-3 py-2 rounded-lg bg-rose-200 hover:bg-rose-300 font-bold text-rose-950"
                title="Quitar jugador"
              >
                -
              </button>
            )}
          </div>
        ))}
      </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3">
        <input
          type="checkbox"
          checked={spicyMode}
          onChange={(event) => onSpicyModeChange(event.target.checked)}
          className="mt-1 h-5 w-5 accent-rose-600"
        />
        <span>
          <span className="block font-bold text-rose-950">¿Activar modo picante?</span>
          <span className="text-sm text-rose-800">
            Incluye preguntas más atrevidas y de coqueteo.
          </span>
        </span>
      </label>
      
      <div className="flex gap-2">
        <button
          onClick={addPlayer}
          className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
        >
          + Añadir jugador
        </button>
        <button
          onClick={() => onStartGame(players)}
          className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold shadow transition"
        >
          Empezar ronda
        </button>
      </div>
    </div>
  );
}