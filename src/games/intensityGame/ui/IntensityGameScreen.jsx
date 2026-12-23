import React from "react";
import RouletteModal from "../../AnonimusGame/ui/RouletteModal";
import HowToPlayButton from "../../../ui/HowToPlayButton";
import { useIntensityGame } from "../hooks/useIntensityGame";

const MIN_PLAYERS = 3;

function GameHeader({ onBack, subtitle }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-slate-900">
          Actúa y adivina
        </h1>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
      </div>
      <div className="flex gap-2">
        <HowToPlayButton gameId="intensity" />
        <button
          onClick={onBack}
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
        >
          Inicio
        </button>
      </div>
    </header>
  );
}

function Scoreboard({ players }) {
  const ranking = [...players].sort(
    (a, b) => b.points - a.points || b.payments - a.payments
  );

  return (
    <section className="space-y-2 rounded-2xl border bg-white/85 p-4">
      <h2 className="font-bold text-slate-800">Puntos y pagos</h2>
      {ranking.map((player, index) => (
        <div
          key={player.id}
          className="flex items-center justify-between gap-3 rounded-lg bg-slate-100 px-3 py-2"
        >
          <span className="font-semibold">
            {index + 1}. {player.name}
          </span>
          <span className="flex gap-3 text-sm">
            <span className="font-bold text-amber-700">
              {player.points} {player.points === 1 ? "punto" : "puntos"}
            </span>
            <span className="font-bold text-rose-700">
              {player.payments}{" "}
              {player.payments === 1 ? "pago" : "pagos"}
            </span>
          </span>
        </div>
      ))}
    </section>
  );
}

export default function IntensityGameScreen({ onBack }) {
  const game = useIntensityGame();
  const {
    players,
    categories,
    phase,
    actor,
    currentGuesser,
    situation,
    intensity,
    selectedGuess,
    roundResult,
    roulette,
    actions,
  } = game;

  function toggleCategory(category) {
    actions.setCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );
  }

  const containerClass =
    "space-y-5 rounded-2xl border border-white/50 bg-white/85 p-5 shadow-xl backdrop-blur-sm";

  if (phase === "lobby") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} />
        <p className="text-slate-700">
          Una persona actúa una situación con una intensidad secreta del 1 al
          10. El resto intenta adivinar el número.
        </p>

        <section>
          <h2 className="mb-2 font-bold text-slate-800">Jugadores</h2>
          <div className="space-y-2">
            {players.map((player) => (
              <div key={player.id} className="flex items-center gap-2">
                <input
                  value={player.name}
                  onChange={(event) =>
                    actions.updatePlayer(player.id, event.target.value)
                  }
                  aria-label={`Nombre del jugador ${player.id}`}
                  className="min-w-0 flex-1 rounded-lg bg-blue-100 px-3 py-2 font-semibold text-slate-900"
                />
                {players.length > MIN_PLAYERS && (
                  <button
                    onClick={() => actions.removePlayer(player.id)}
                    aria-label={`Quitar ${player.name}`}
                    className="rounded-lg bg-rose-200 px-3 py-2 font-bold text-rose-950"
                  >
                    −
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={actions.addPlayer}
            className="mt-2 w-full rounded-lg bg-blue-600 px-3 py-2 font-bold text-white hover:bg-blue-700"
          >
            + Añadir jugador
          </button>
        </section>

        <section className="space-y-3 rounded-xl bg-white/70 p-4">
          <h2 className="font-bold text-slate-800">Situaciones</h2>
          <p className="text-sm text-slate-600">
            Las normales siempre están incluidas. Puedes añadir otras
            categorías:
          </p>
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={categories.includes("incomodas")}
              onChange={() => toggleCategory("incomodas")}
              className="h-5 w-5 accent-amber-600"
            />
            <span>Situaciones incómodas</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={categories.includes("picantes")}
              onChange={() => toggleCategory("picantes")}
              className="h-5 w-5 accent-rose-600"
            />
            <span>Situaciones picantes</span>
          </label>
        </section>

        {players.some((player) => player.points || player.payments) && (
          <Scoreboard players={players} />
        )}
        <button
          onClick={actions.startGame}
          className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white shadow hover:bg-green-700"
        >
          Empezar partida
        </button>
      </main>
    );
  }

  if (phase === "roulette") {
    return (
      <RouletteModal
        roulette={roulette}
        onSpin={actions.spinRoulette}
        onBackToLobby={actions.returnFromRoulette}
        backLabel="Volver al resumen"
        gameId="intensity"
      />
    );
  }

  if (phase === "gameSummary") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Resumen de la partida" />
        <Scoreboard players={players} />
        <div className="flex flex-wrap gap-3">
          <button
            onClick={actions.openRoulette}
            className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700"
          >
            Ruleta final (paga triple)
          </button>
          <button
            onClick={actions.changeSettings}
            className="rounded-xl bg-slate-200 px-4 py-3 font-semibold text-slate-900 hover:bg-slate-300"
          >
            Volver al lobby
          </button>
        </div>
      </main>
    );
  }

  if (phase === "actorIntro") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Preparad la actuación" />
        <section
          key={`actor-${actor?.id}`}
          className="animate-scale-up rounded-2xl bg-blue-50 p-8 text-center"
          aria-live="polite"
        >
          <p className="font-bold uppercase tracking-widest text-blue-700">
            Le toca actuar a
          </p>
          <h2 className="mt-3 break-words text-4xl font-black text-slate-900">
            {actor?.name}
          </h2>
          <button
            onClick={actions.beginActing}
            className="mt-7 rounded-xl bg-blue-600 px-8 py-3 text-lg font-bold text-white hover:bg-blue-700"
          >
            Ver situación
          </button>
        </section>
      </main>
    );
  }

  if (phase === "acting") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle={`Actúa: ${actor?.name}`} />
        <section className="animate-scale-up space-y-5 rounded-2xl bg-amber-50 p-6 text-center">
          <h2 className="text-sm font-bold uppercase tracking-widest text-amber-800">
            Representa esta situación
          </h2>
          <p className="text-2xl font-black text-slate-900">{situation}</p>
          <div className="rounded-xl bg-white/80 p-4">
            <p className="text-sm font-semibold text-slate-600">
              Intensidad secreta
            </p>
            <p className="text-6xl font-black text-rose-600">{intensity}</p>
            <p className="text-sm text-slate-500">del 1 al 10</p>
          </div>
          <button
            onClick={actions.finishActing}
            className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white hover:bg-green-700"
          >
            Ya he actuado
          </button>
        </section>
      </main>
    );
  }

  if (phase === "guessIntro") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Turno de adivinar" />
        <section
          key={`guesser-${currentGuesser?.id}`}
          className="animate-scale-up rounded-2xl bg-violet-50 p-8 text-center"
          aria-live="polite"
        >
          <p className="font-bold uppercase tracking-widest text-violet-700">
            Pasa el móvil a
          </p>
          <h2 className="mt-3 break-words text-4xl font-black text-slate-900">
            {currentGuesser?.name}
          </h2>
          <p className="mt-4 text-slate-600">
            Adivina la intensidad con la que actuó {actor?.name}.
          </p>
          <button
              onClick={actions.beginGuess}
            className="mt-7 rounded-xl bg-violet-600 px-8 py-3 text-lg font-bold text-white hover:bg-violet-700"
          >
            Estoy listo
          </button>
        </section>
      </main>
    );
  }

  if (phase === "guessing") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle={`Adivina: ${currentGuesser?.name}`} />
        <section className="space-y-5 text-center">
          <h2 className="text-xl font-bold text-slate-800">
            ¿Qué intensidad hizo {actor?.name}?
          </h2>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }, (_, index) => index + 1).map((number) => (
              <button
                key={number}
                onClick={() => actions.setSelectedGuess(number)}
                aria-pressed={selectedGuess === number}
                className={`rounded-xl border-2 py-3 text-xl font-black transition ${
                  selectedGuess === number
                    ? "border-blue-700 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-900 hover:border-blue-400"
                }`}
              >
                {number}
              </button>
            ))}
          </div>
          <button
            onClick={actions.submitGuess}
            disabled={selectedGuess === null}
            className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            Confirmar número
          </button>
        </section>
      </main>
    );
  }

  if (phase === "roundResults" && roundResult) {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Resultado de la ronda" />
        <section
          className={`animate-scale-up rounded-2xl border-2 p-5 text-center ${
            roundResult.majorityCorrect
              ? "border-green-400 bg-green-50"
              : "border-rose-400 bg-rose-50"
          }`}
          aria-live="polite"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-slate-600">
            Situación
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900">
            {roundResult.situation}
          </p>
          <p className="mt-4 text-5xl font-black text-slate-900">
            Intensidad {roundResult.intensity}
          </p>
          <p className="mt-2 text-lg font-bold">
            {roundResult.correctCount} de {roundResult.guesses.length}{" "}
            acertaron
          </p>
          <p className="mt-3 text-xl font-black">
            {roundResult.majorityCorrect
              ? `${actor?.name} gana 1 punto; pagan todos los demás.`
              : `${actor?.name} paga x2.`}
          </p>
          <p className="mt-2 text-sm text-slate-700">
            Pagos de esta ronda:{" "}
            {roundResult.payers
              .map((id) => players.find((player) => player.id === id)?.name)
              .filter(Boolean)
              .join(", ")}
          </p>
        </section>
        <section className="space-y-2 rounded-2xl border bg-white/85 p-4">
          <h2 className="font-bold text-slate-800">Apuestas</h2>
          {roundResult.guesses.map((guess) => {
            const player = players.find((item) => item.id === guess.playerId);
            const isCorrect = guess.value === roundResult.intensity;
            return (
              <div
                key={guess.playerId}
                className="flex justify-between rounded-lg bg-slate-100 px-3 py-2"
              >
                <span>{player?.name}</span>
                <span className={isCorrect ? "font-bold text-green-700" : "text-rose-700"}>
                  {guess.value} {isCorrect ? "✓" : "✗"}
                </span>
              </div>
            );
          })}
        </section>
        <Scoreboard players={players} />
        <div className="flex gap-3">
          <button
            onClick={actions.nextRound}
            className="flex-1 rounded-xl bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700"
          >
            Siguiente turno
          </button>
          <button
            onClick={actions.finishGame}
            className="rounded-xl bg-slate-800 px-4 py-3 font-semibold text-white hover:bg-slate-900"
          >
            Finalizar partida
          </button>
        </div>
      </main>
    );
  }

  return null;
}
