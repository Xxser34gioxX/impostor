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
    <div className="space-y-4 rounded-2xl border bg-white/80 p-4 pb-24 shadow sm:pb-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Juego del Impostor</h1>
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

      <section>
        <div className="mb-2 grid grid-cols-[1fr_auto_auto] gap-3 px-2 text-sm font-bold">
          <span className="text-blue-700">Jugadores</span>
          <span className="text-amber-700">Puntos</span>
          <span className="text-green-700">Acciones</span>
        </div>
        <div className="max-h-64 space-y-2 overflow-auto rounded-2xl border bg-white/50 p-2">
          {players.map((player) => (
            <div key={player.id} className="flex items-center gap-2">
              <label className="min-w-0 flex-1">
                <span className="block text-xs text-slate-500">ID: {player.id}</span>
                <input
                  value={player.name}
                  onChange={(event) =>
                    actions.updatePlayer(player.id, { name: event.target.value })
                  }
                  className="w-full rounded bg-blue-100 px-2 py-1 font-semibold text-slate-900"
                  aria-label={`Nombre del jugador ${player.id}`}
                />
              </label>
              <span className="min-w-14 rounded border border-amber-300 bg-amber-100 px-2 py-1 text-center font-bold text-amber-950">
                {player.points}
              </span>
              <button
                onClick={actions.addPlayer}
                className="rounded bg-green-200 px-3 py-1 font-bold hover:bg-green-300"
                aria-label="Añadir jugador"
              >
                +
              </button>
              {players.length > MIN_PLAYERS && (
                <button
                  onClick={() => actions.removePlayer(player.id)}
                  className="rounded bg-rose-200 px-3 py-1 font-bold text-rose-950 hover:bg-rose-300"
                  aria-label={`Quitar ${player.name}`}
                >
                  -
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={actions.addPlayer}
            className="flex-1 rounded bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Añadir jugador
          </button>
          <button
            onClick={resetNames}
            className="flex-1 rounded bg-amber-400 px-3 py-2 font-semibold text-slate-950 hover:bg-amber-500"
          >
            Restablecer nombres
          </button>
        </div>
      </section>

      <section className="space-y-3 rounded-xl bg-white/60 p-3">
        <h2 className="font-bold underline underline-offset-4">Opciones</h2>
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
