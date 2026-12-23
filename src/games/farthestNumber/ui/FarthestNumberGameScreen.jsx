import React from "react";
import RouletteModal from "../../AnonimusGame/ui/RouletteModal";
import HowToPlayButton from "../../../ui/HowToPlayButton";
import { useFarthestNumberGame } from "../hooks/useFarthestNumberGame";

const MIN_PLAYERS = 3;

function formatNumber(value) {
  return new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 3,
  }).format(value);
}

function GameHeader({ onBack, subtitle }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-slate-900">El Más Lejos</h1>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
      </div>
      <div className="flex gap-2">
        <HowToPlayButton gameId="farthestNumber" />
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
    (first, second) =>
      second.points - first.points || first.payments - second.payments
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
              {player.payments} {player.payments === 1 ? "pago" : "pagos"}
            </span>
          </span>
        </div>
      ))}
    </section>
  );
}

export default function FarthestNumberGameScreen({ onBack }) {
  const game = useFarthestNumberGame();
  const {
    players,
    phase,
    question,
    currentPlayer,
    turnIndex,
    draftGuess,
    draftPredictionId,
    results,
    roulette,
    actions,
  } = game;
  const containerClass =
    "space-y-5 rounded-2xl border border-white/50 bg-white/85 p-5 shadow-xl backdrop-blur-sm";
  const guess = Number(draftGuess);
  const validGuess = draftGuess.trim() !== "" && Number.isFinite(guess);
  const validPrediction = players.some(
    (player) => String(player.id) === draftPredictionId
  );

  if (phase === "roulette") {
    return (
      <RouletteModal
        roulette={roulette}
        onSpin={actions.spinRoulette}
        onBackToLobby={actions.returnToLobby}
        backLabel="Volver al lobby"
        title="Ruleta final de perdedores"
        description="Entre los tres con menos puntos; los empates en el corte también entran. Quien salga paga x3."
        candidateScoreLabel="puntos"
        paymentLabel="PAGA TRIPLE!"
        paymentEmoji="🍺🍺🍺"
        disableBackWhileSpinning
        gameId="farthestNumber"
      />
    );
  }

  if (phase === "lobby") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} />
        <p className="text-slate-700">
          Cada jugador estima una respuesta numérica y predice quién quedará más
          lejos. Los puntos y pagos se acumulan entre rondas.
        </p>
        <section>
          <h2 className="mb-2 font-bold text-slate-800">
            Jugadores (mínimo {MIN_PLAYERS})
          </h2>
          <div className="max-h-72 space-y-2 overflow-auto pr-1">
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
                    className="rounded-lg bg-rose-200 px-3 py-2 font-bold text-rose-950 hover:bg-rose-300"
                  >
                    −
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={actions.addPlayer}
            className="mt-2 w-full rounded-lg bg-blue-600 px-3 py-3 font-bold text-white hover:bg-blue-700"
          >
            + Añadir jugador
          </button>
        </section>
        {players.some((player) => player.points || player.payments) && (
          <Scoreboard players={players} />
        )}
        <button
          onClick={actions.startRound}
          disabled={players.length < MIN_PLAYERS}
          className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white shadow hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Empezar ronda
        </button>
      </main>
    );
  }

  if (phase === "playerIntro") {
    return (
      <main className={containerClass}>
        <GameHeader
          onBack={onBack}
          subtitle={`Turno ${turnIndex + 1} de ${players.length}`}
        />
        <section
          key={currentPlayer?.id}
          className="animate-scale-up space-y-5 rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100 p-8 text-center shadow-lg"
          aria-live="polite"
        >
          <p className="text-lg font-semibold text-slate-600">Pasa el móvil a</p>
          <h2 className="break-words text-4xl font-black text-slate-900">
            {currentPlayer?.name}
          </h2>
          <button
            onClick={actions.beginTurn}
            className="rounded-xl bg-blue-600 px-8 py-3 text-lg font-bold text-white shadow transition hover:bg-blue-700 active:scale-95"
          >
            Ya estoy listo
          </button>
        </section>
      </main>
    );
  }

  if (phase === "answering" && question && currentPlayer) {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle={`Turno de ${currentPlayer.name}`} />
        <section className="space-y-4">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
              Pregunta {question.unit ? `(${question.unit})` : ""}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              {question.question}
            </h2>
          </div>
          <label className="block space-y-2">
            <span className="font-semibold text-slate-800">
              Tu respuesta numérica{question.unit ? ` en ${question.unit}` : ""}
            </span>
            <input
              type="number"
              step="any"
              value={draftGuess}
              onChange={(event) => actions.setDraftGuess(event.target.value)}
              aria-label="Tu respuesta numérica"
              className="w-full rounded-xl border-2 border-blue-200 bg-white p-3 text-lg text-slate-900 outline-none focus:border-blue-500"
            />
          </label>
          <label className="block space-y-2">
            <span className="font-semibold text-slate-800">
              ¿Quién crees que quedará más lejos de acertar?
            </span>
            <select
              value={draftPredictionId}
              onChange={(event) =>
                actions.setDraftPredictionId(event.target.value)
              }
              aria-label="Jugador que crees que quedará más lejos"
              className="w-full rounded-xl border-2 border-blue-200 bg-white p-3 text-slate-900 outline-none focus:border-blue-500"
            >
              <option value="">Elige un jugador, incluido tú</option>
              {players.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                  {player.id === currentPlayer.id ? " (tú)" : ""}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={actions.submitTurn}
            disabled={!validGuess || !validPrediction}
            className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {turnIndex + 1 < players.length
              ? "Confirmar y pasar al siguiente jugador"
              : "Confirmar y ver resultados"}
          </button>
          {(!validGuess || !validPrediction) && (
            <p className="text-center text-sm font-semibold text-slate-600">
              Introduce un número y elige a quién crees que quedará más lejos.
            </p>
          )}
        </section>
      </main>
    );
  }

  if (phase === "roundResults" && results) {
    const getPlayerName = (id) =>
      players.find((player) => player.id === id)?.name ?? "Jugador";
    const closestNames = results.closestPlayerIds.map(getPlayerName).join(", ");
    const farthestNames = results.farthestPlayerIds.map(getPlayerName).join(", ");

    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Resultados de la ronda" />
        <section className="space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-amber-800">
            {results.question.question}
          </p>
          <p className="text-4xl font-black text-slate-900">
            {formatNumber(results.question.answer)}
            {results.question.unit ? ` ${results.question.unit}` : ""}
          </p>
          <p className="text-sm text-slate-700">
            Más cerca: <strong>{closestNames}</strong> · Más lejos:{" "}
            <strong>{farthestNames}</strong>
          </p>
        </section>
        <section className="space-y-3">
          {results.answers.map((answer) => (
            <article
              key={answer.playerId}
              className={`space-y-2 rounded-xl border p-4 ${
                answer.isFarthest
                  ? "border-rose-300 bg-rose-50"
                  : answer.isClosest
                    ? "border-green-300 bg-green-50"
                    : "border-slate-200 bg-white/85"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-slate-900">
                  {getPlayerName(answer.playerId)}
                </h2>
                <span className="font-semibold text-slate-700">
                  Error: {formatNumber(answer.distance)}
                  {results.question.unit ? ` ${results.question.unit}` : ""}
                </span>
              </div>
              <p className="text-slate-800">
                Respondió {formatNumber(answer.guess)}
                {results.question.unit ? ` ${results.question.unit}` : ""} y
                señaló a {getPlayerName(answer.predictedPlayerId)}.
              </p>
              <p className="font-semibold text-blue-800">
                {answer.pointsEarned > 0
                  ? `Gana ${answer.pointsEarned} ${
                      answer.pointsEarned === 1 ? "punto" : "puntos"
                    }.`
                  : "No gana puntos esta ronda."}
                {answer.predictedFarthest && " Acertó quién quedó más lejos."}
              </p>
              {answer.isFarthest && (
                <p className="font-black text-rose-800">
                  Quedó más lejos y paga x{answer.paymentsDue}.
                </p>
              )}
              {answer.selfVoteExcluded && (
                <p className="text-sm font-semibold text-amber-900">
                  Su voto por sí mismo no aumenta el pago.
                </p>
              )}
              {answer.selfVotePenalty && (
                <p className="font-black text-rose-800">
                  Se eligió a sí mismo y no quedó más lejos: paga x1.
                </p>
              )}
            </article>
          ))}
        </section>
        <Scoreboard players={players} />
        <div className="flex flex-wrap gap-3">
          <button
            onClick={actions.nextRound}
            className="flex-1 rounded-xl bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700"
          >
            Siguiente ronda
          </button>
          <button
            onClick={() => {
              if (
                window.confirm(
                  "Vas a acabar la partida y hacer la ruleta entre los tres jugadores con menos puntos (incluidos los empates en el corte). Quien salga paga x3. ¿Continuar?"
                )
              ) {
                actions.openFinalRoulette();
              }
            }}
            className="flex-1 rounded-xl bg-rose-600 px-4 py-3 font-bold text-white hover:bg-rose-700"
          >
            Acabar partida (ruleta x3)
          </button>
        </div>
      </main>
    );
  }

  return null;
}
