import React from "react";
import { MIN_PLAYERS } from "../logic/config";
import HowToPlayButton from "../../../ui/HowToPlayButton";

export default function ImpostorLobby({
  players,
  settings,
  allCategories,
  categoryCounts,
  filteredQuestions,
  actions,
  onBack,
  onOpenCategories,
}) {
  const maxImpostors = Math.max(1, players.length - 1);

  function resetNames() {
    if (window.confirm("¿Quieres restablecer los nombres de todos los jugadores?")) {
      actions.resetNames();
    }
  }

  return (
    <div className="space-y-5 rounded-3xl border border-white/60 bg-gradient-to-br from-white/95 to-slate-50/90 p-4 pb-24 shadow-2xl sm:pb-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl"
          >
            🕵️
          </span>
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Juego del Impostor
            </h1>
            <p className="text-sm text-slate-600">
              Preparad la partida y elegid el modo.
            </p>
          </div>
        </div>
        <div className="flex w-full flex-wrap justify-end gap-2 sm:w-auto">
          {settings.gameMode === "words" && (
            <button
              onClick={onOpenCategories}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Ver categorías
            </button>
          )}
          <HowToPlayButton gameId="impostor" />
          <button
            onClick={onBack}
            className="rounded-lg bg-slate-800 px-3 py-2 text-sm text-white"
          >
            Inicio
          </button>
        </div>
      </header>

      <section className="space-y-3 rounded-2xl border border-blue-100 bg-white/65 p-3">
        <header className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-black text-slate-900">Jugadores</h2>
            <p className="text-xs text-slate-600">
              {players.length} participantes · {MIN_PLAYERS} como mínimo
            </p>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">
            Puntos
          </span>
        </header>
        <div className="max-h-64 space-y-2 overflow-auto rounded-xl pr-1">
          {players.map((player) => (
            <div
              key={player.id}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
            >
              <label className="min-w-0 flex-1">
                <span className="mb-1 block text-xs font-bold text-slate-500">
                  Jugador {player.id}
                </span>
                <input
                  value={player.name}
                  onChange={(event) =>
                    actions.updatePlayer(player.id, { name: event.target.value })
                  }
                  className="w-full rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 font-semibold text-slate-900 outline-none focus:border-blue-400"
                  aria-label={`Nombre del jugador ${player.id}`}
                />
              </label>
              <span className="min-w-12 rounded-xl bg-amber-100 px-2 py-2 text-center font-black text-amber-950">
                {player.points}
              </span>
              {players.length > MIN_PLAYERS && (
                <button
                  onClick={() => actions.removePlayer(player.id)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-xl font-bold text-rose-800 transition hover:bg-rose-200"
                  aria-label={`Quitar ${player.name}`}
                >
                  −
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={actions.addPlayer}
            className="flex-1 rounded-xl bg-blue-600 px-3 py-3 font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            + Añadir jugador
          </button>
          <button
            onClick={resetNames}
            className="flex-1 rounded-xl bg-amber-100 px-3 py-3 font-bold text-amber-950 transition hover:bg-amber-200"
          >
            Restablecer nombres
          </button>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white/65 p-4">
        <h2 className="text-lg font-black text-slate-900">Opciones de partida</h2>
        <label className="flex items-center justify-between gap-3">
          <span>Modo de juego</span>
          <select
            value={settings.gameMode}
            onChange={(event) => actions.setGameMode(event.target.value)}
            className="rounded bg-slate-50 px-2 py-1"
          >
            <option value="words">Palabras</option>
            <option value="questions">Preguntas</option>
          </select>
        </label>

        {settings.gameMode === "words" && (
          <label className="flex items-center justify-between gap-3">
            <span>Mostrar categoría a todos</span>
            <input
              type="checkbox"
              checked={settings.showClassForAll}
              onChange={(event) =>
                actions.setShowClassForAll(event.target.checked)
              }
              className="h-4 w-4"
            />
          </label>
        )}

        {!settings.randomImpostors && (
          <label className="flex items-center justify-between gap-3">
            <span>Número de impostores</span>
            <select
              value={settings.numImpostors}
              onChange={(event) =>
                actions.setNumImpostors(Number(event.target.value))
              }
              className="rounded bg-slate-50 px-2 py-1"
            >
              {Array.from({ length: maxImpostors }, (_, index) => index + 1).map(
                (count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                )
              )}
            </select>
          </label>
        )}

        <label className="flex items-center justify-between gap-3">
          <span>¿Impostores aleatorios?</span>
          <input
            type="checkbox"
            checked={settings.randomImpostors}
            onChange={(event) =>
              actions.setRandomImpostors(event.target.checked)
            }
            className="h-4 w-4"
          />
        </label>

        {settings.randomImpostors && (
          <div className="space-y-2 border-l-2 border-slate-200 pl-3">
            <label className="flex items-center justify-between gap-3">
              <span>Mínimo de impostores</span>
              <select
                value={settings.minImpostors}
                onChange={(event) =>
                  actions.setMinImpostors(Number(event.target.value))
                }
                className="rounded bg-slate-50 px-2 py-1"
              >
                {Array.from(
                  { length: Math.max(1, settings.maxImpostors) },
                  (_, index) => index + 1
                ).map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center justify-between gap-3">
              <span>Máximo de impostores</span>
              <select
                value={settings.maxImpostors}
                onChange={(event) =>
                  actions.setMaxImpostors(Number(event.target.value))
                }
                className="rounded bg-slate-50 px-2 py-1"
              >
                {Array.from(
                  {
                    length: Math.max(
                      1,
                      maxImpostors - settings.minImpostors + 1
                    ),
                  },
                  (_, index) => settings.minImpostors + index
                ).map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </section>

      <label className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-3 font-semibold">
        <span>{`Modo Light (${
          settings.gameMode === "questions"
            ? "sin preguntas ofensivas"
            : "sin palabras ofensivas"
        })`}</span>
        <input
          type="checkbox"
          checked={settings.lightMode}
          onChange={(event) => actions.setLightMode(event.target.checked)}
          className="h-4 w-4 accent-green-600"
        />
      </label>

      {settings.gameMode === "words" ? (
        <section>
          <h2 className="text-sm font-bold uppercase text-blue-700">
            Categorías para esta partida
          </h2>
          <div className="mt-2 rounded-lg border bg-white/50 p-2">
            <div className="mb-2 flex gap-2">
              <button
                onClick={actions.selectAllCategories}
                className="rounded bg-green-300 px-2 py-1 text-sm font-semibold"
              >
                Seleccionar todo
              </button>
              <button
                onClick={actions.clearAllCategories}
                className="rounded bg-rose-300 px-2 py-1 text-sm font-semibold"
              >
                Limpiar
              </button>
            </div>
            <div className="grid max-h-44 grid-cols-2 gap-2 overflow-auto">
              {allCategories.map((category) => (
                <label key={category} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.selectedCategories.includes(category)}
                    onChange={() => actions.toggleCategory(category)}
                  />
                  <span className="text-xs font-bold uppercase text-blue-700">
                    {category}{" "}
                    <span className="font-normal text-slate-500">
                      ({categoryCounts[category]})
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <p className="rounded-lg bg-white/60 p-3 text-sm text-slate-700">
          {filteredQuestions.length} pares de preguntas disponibles
          {settings.lightMode
            ? " (solo preguntas no ofensivas)."
            : " (preguntas normales y ofensivas)."}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
        <div className="mx-auto flex max-w-2xl gap-2">
          <button
            onClick={actions.startRoundWithAnimation}
            className="flex-1 rounded-lg bg-green-600 px-3 py-3 font-bold text-white hover:bg-green-700"
          >
            Iniciar partida
          </button>
          <button
            onClick={() => actions.setModal("finalResults")}
            disabled={!players.some((player) => player.points > 0)}
            className="flex-1 rounded-lg bg-amber-500 px-3 py-3 font-bold text-white enabled:hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            Resultado final
          </button>
        </div>
      </div>
    </div>
  );
}
