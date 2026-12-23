import React, { useState } from "react";
import WORD_BANK from "../data/words.json";
import { filterWordBank } from "../logic/words";

function DialogFrame({ children, onClose, className = "max-w-lg" }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <section
        className={`max-h-[85vh] w-full overflow-auto rounded-2xl bg-white p-5 shadow-2xl ${className}`}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </section>
    </div>
  );
}

export function CategoriesDialog({ categories, lightMode, onClose }) {
  const [expandedCategories, setExpandedCategories] = useState(
    () => new Set(categories)
  );

  function toggleCategory(category) {
    setExpandedCategories((previous) => {
      const next = new Set(previous);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  return (
    <DialogFrame onClose={onClose} className="max-w-4xl">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Categorías y palabras</h2>
        <button
          onClick={onClose}
          className="rounded bg-rose-600 px-3 py-1 text-white"
        >
          Cerrar
        </button>
      </header>
      {categories.map((category) => {
        const words = filterWordBank(WORD_BANK, {
          selectedCategories: [category],
          lightMode,
        });
        const expanded = expandedCategories.has(category);

        return (
          <section key={category} className="mb-4">
            <button
              onClick={() => toggleCategory(category)}
              className="flex w-full items-center justify-between gap-3 text-left font-bold uppercase text-blue-700"
              aria-expanded={expanded}
            >
              <span>
                {expanded ? "▼" : "▶"} Categoría: {category}
              </span>
              <span className="text-sm font-normal text-slate-500">
                {words.length}
              </span>
            </button>
            {expanded && (
              <ul className="mt-2 list-inside list-disc text-sm text-slate-700">
                {words.map((item, index) => (
                  <li key={`${item.word}-${index}`}>{item.word}</li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </DialogFrame>
  );
}

export function FinalScoresDialog({ players, onClose, onResetScores }) {
  const rankedPlayers = [...players].sort((a, b) => b.points - a.points);

  return (
    <DialogFrame onClose={onClose}>
      <h2 className="mb-4 text-center text-2xl font-bold">
        Resultado final del juego
      </h2>
      <ol className="space-y-2">
        {rankedPlayers.map((player, index) => (
          <li
            key={player.id}
            className="flex items-center justify-between rounded bg-slate-100 px-3 py-2"
          >
            <span className="font-semibold">
              {index + 1}.º {player.name}
            </span>
            <span className="rounded bg-amber-400 px-2 py-1 font-bold text-white">
              {player.points}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded bg-slate-200 px-4 py-2 font-semibold"
        >
          Volver
        </button>
        <button
          onClick={onResetScores}
          className="rounded bg-rose-600 px-4 py-2 font-semibold text-white"
        >
          Reiniciar puntos
        </button>
      </div>
    </DialogFrame>
  );
}

export function NoticeDialog({ onClose }) {
  return (
    <DialogFrame onClose={onClose} className="max-w-sm">
      <h2 className="mb-2 text-center text-xl font-bold text-rose-700">
        ¡Atención!
      </h2>
      <p className="mb-4 text-center">
        Aún no se han revelado todas las cartas.
      </p>
      <button
        onClick={onClose}
        className="mx-auto block rounded bg-rose-600 px-4 py-2 text-white"
      >
        Cerrar
      </button>
    </DialogFrame>
  );
}

export function VictoryDialog({
  winner,
  players,
  onBackToLobby,
  onNextRound,
  isQuestionMode = false,
  onFinishMatch,
}) {
  const playersWon = winner === "players";

  return (
    <DialogFrame onClose={onBackToLobby}>
      <h2
        className={`mb-3 text-center text-2xl font-bold ${
          playersWon ? "text-green-700" : "text-rose-700"
        }`}
      >
        {isQuestionMode
          ? playersWon
            ? "¡Habéis eliminado al impostor!"
            : "¡El impostor gana!"
          : playersWon
            ? "¡Habéis eliminado a todos los impostores!"
            : "¡Los impostores ganan!"}
      </h2>
      <p className="mb-4 text-center text-slate-700">
        {isQuestionMode
          ? playersWon
            ? "Se suman 100 puntos a cada jugador."
            : "Cada impostor recibe 300 puntos."
          : playersWon
            ? "Solo reciben puntos los jugadores que siguen vivos."
            : "Los impostores han sobrevivido y ganan la ronda."}
      </p>
      <ul className="mb-5 max-h-48 space-y-1 overflow-auto rounded-lg border bg-slate-50 p-3">
        {players.map((player) => (
          <li
            key={player.id}
            className="flex justify-between border-b border-slate-200 py-1 last:border-0"
          >
            <span>{player.name}</span>
            <span>
              {player.points - player.lastGain} + {player.lastGain} ={" "}
              <strong>{player.points}</strong>
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={onBackToLobby}
          className="rounded bg-blue-600 px-4 py-2 font-semibold text-white"
        >
          Ir al menú
        </button>
        <button
          onClick={onNextRound}
          className="rounded bg-green-600 px-4 py-2 font-semibold text-white"
        >
          Siguiente partida
        </button>
        {onFinishMatch && (
          <button
            onClick={onFinishMatch}
            className="rounded bg-rose-600 px-4 py-2 font-semibold text-white"
          >
            Acabar partida (ruleta x3)
          </button>
        )}
      </div>
    </DialogFrame>
  );
}
