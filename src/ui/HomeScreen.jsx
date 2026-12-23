import React, { useState } from "react";
import HomeRoulette from "./HomeRoulette";

const GAMES = [
  {
    id: "impostor",
    label: "El Impostor",
    icon: "🕵️",
    style: "bg-emerald-600 hover:bg-emerald-700",
    mode: "group",
    minPlayers: 3,
    maxPlayers: null,
  },
  {
    id: "votacion",
    label: "Votación",
    icon: "🗳️",
    style: "bg-blue-600 hover:bg-blue-700",
    mode: "group",
    minPlayers: 3,
    maxPlayers: null,
  },
  {
    id: "game3",
    label: "Yo nunca nunca",
    icon: "🙋",
    style: "bg-amber-500 hover:bg-amber-600 text-black",
    mode: "group",
    minPlayers: 2,
    maxPlayers: null,
  },
  {
    id: "game4",
    label: "Actúa y adivina",
    icon: "🎭",
    style: "bg-violet-600 hover:bg-violet-700",
    mode: "group",
    minPlayers: 3,
    maxPlayers: null,
  },
  {
    id: "game5",
    label: "El Asesino",
    icon: "🔪",
    style: "bg-rose-600 hover:bg-rose-700",
    mode: "group",
    minPlayers: 6,
    maxPlayers: null,
  },
  {
    id: "game6",
    label: "El Chistoso",
    icon: "😂",
    style: "bg-fuchsia-600 hover:bg-fuchsia-700",
    mode: "group",
    minPlayers: 3,
    maxPlayers: null,
  },
  {
    id: "game7",
    label: "El Más Lejos",
    icon: "🎯",
    style: "bg-cyan-600 hover:bg-cyan-700",
    mode: "group",
    minPlayers: 3,
    maxPlayers: null,
  },
  {
    id: "game8",
    label: "Adivina la bandera",
    icon: "🚩",
    style: "bg-red-600 hover:bg-red-700",
    mode: ["individual", "group"],
    minPlayers: 1,
    maxPlayers: 2,
    playerRanges: [
      { mode: "individual", minPlayers: 1, maxPlayers: 2 },
      { mode: "group", minPlayers: 3, maxPlayers: null },
    ],
  },
];

const MODES = [
  { id: "individual", label: "Individual" },
  { id: "group", label: "En grupo" },
];

function formatPlayerRange(game) {
  if (game.maxPlayers === null) return `${game.minPlayers}+ personas`;
  if (game.minPlayers === game.maxPlayers) return `${game.minPlayers} personas`;
  return `${game.minPlayers}–${game.maxPlayers} personas`;
}

function formatGameMode(game) {
  const modes = Array.isArray(game.mode) ? game.mode : [game.mode];
  if (modes.length > 1) return "Individual o en grupo";
  return modes[0] === "individual" ? "Individual" : "En grupo";
}

function formatGameAvailability(game) {
  if (game.playerRanges) {
    return game.playerRanges
      .map((range) => {
        const mode = range.mode === "individual" ? "Individual" : "En grupo";
        return `${mode} · ${formatPlayerRange(range)}`;
      })
      .join(" / ");
  }

  return `${formatGameMode(game)} · ${formatPlayerRange(game)}`;
}

export default function HomeScreen({ onNavigate }) {
  const [selectedModes, setSelectedModes] = useState(
    MODES.map((mode) => mode.id)
  );
  const [minimumPlayers, setMinimumPlayers] = useState("1");
  const [maximumPlayers, setMaximumPlayers] = useState("20");

  function toggleMode(modeId) {
    setSelectedModes((previous) =>
      previous.includes(modeId)
        ? previous.filter((mode) => mode !== modeId)
        : [...previous, modeId]
    );
  }

  const minimum = Number(minimumPlayers);
  const maximum = Number(maximumPlayers);
  const invalidRange =
    !Number.isInteger(minimum) ||
    !Number.isInteger(maximum) ||
    minimum < 1 ||
    maximum < minimum;
  const filteredGames = invalidRange
    ? []
    : GAMES.filter((game) => {
        const modes = Array.isArray(game.mode) ? game.mode : [game.mode];
        const playerRanges =
          game.playerRanges ??
          modes.map((mode) => ({
            mode,
            minPlayers: game.minPlayers,
            maxPlayers: game.maxPlayers,
          }));
        return playerRanges.some(
          (range) =>
            selectedModes.includes(range.mode) &&
            range.minPlayers <= maximum &&
            (range.maxPlayers === null || range.maxPlayers >= minimum)
        );
      });

  return (
    <>
      <main className="flex h-[calc(100dvh-2rem)] flex-col gap-3">
        <header className="shrink-0 pt-1 pr-12 text-center">
          <h1 className="text-2xl font-black text-white drop-shadow sm:text-3xl">
            Elige un juego
          </h1>
        </header>

        <details className="group shrink-0 rounded-2xl border border-white/50 bg-white/85 p-3 shadow-lg backdrop-blur-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between font-bold text-slate-800">
            <span>Filtro</span>
            <span
              aria-hidden="true"
              className="transition-transform group-open:rotate-180"
            >
              ▾
            </span>
          </summary>
          <div className="mt-3 space-y-3 border-t border-slate-200 pt-3">
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-slate-800">
                Modo de juego
              </legend>
              <div className="flex flex-wrap gap-2">
                {MODES.map((mode) => (
                  <label
                    key={mode.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 font-semibold transition ${
                      selectedModes.includes(mode.id)
                        ? "border-blue-500 bg-blue-50 text-blue-950"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedModes.includes(mode.id)}
                      onChange={() => toggleMode(mode.id)}
                      className="h-4 w-4 accent-blue-600"
                    />
                    {mode.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-slate-800">
                Número de personas
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  <span className="block">Mínimo</span>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={minimumPlayers}
                    onChange={(event) => setMinimumPlayers(event.target.value)}
                    aria-label="Mínimo de personas"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  />
                </label>
                <label className="space-y-1 text-sm font-semibold text-slate-700">
                  <span className="block">Máximo</span>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={maximumPlayers}
                    onChange={(event) => setMaximumPlayers(event.target.value)}
                    aria-label="Máximo de personas"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
                  />
                </label>
              </div>
              {invalidRange && (
                <p
                  className="mt-2 text-sm font-semibold text-rose-700"
                  role="alert"
                >
                  El máximo debe ser igual o mayor que el mínimo.
                </p>
              )}
            </fieldset>
          </div>
        </details>

        <section
          aria-label="Juegos disponibles"
          className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-white/40 bg-black/10 shadow-inner"
        >
          {filteredGames.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 p-3">
              {filteredGames.map((game) => (
                <button
                  key={game.id}
                  onClick={() => onNavigate(game.id)}
                  className={`flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center font-bold text-white shadow transition active:scale-[0.98] ${game.style}`}
                >
                  <span aria-hidden="true" className="text-3xl">
                    {game.icon}
                  </span>
                  <span className="text-base leading-tight sm:text-lg">
                    {game.label}
                  </span>
                  <span className="text-xs font-semibold opacity-90">
                    {formatGameAvailability(game)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="p-6 text-center font-semibold text-white drop-shadow">
              No hay juegos que coincidan con esos filtros.
            </p>
          )}
        </section>
      </main>
      <HomeRoulette />
    </>
  );
}
