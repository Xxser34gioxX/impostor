import React, { useState } from "react";
import RouletteModal from "../../AnonimusGame/ui/RouletteModal";
import HowToPlayButton from "../../../ui/HowToPlayButton";
import { useFlagQuizGame } from "../hooks/useFlagQuizGame";

const MIN_GROUP_PLAYERS = 3;

function GameHeader({ onBack, subtitle }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-slate-900">
          Adivina la bandera
        </h1>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
      </div>
      <div className="flex gap-2">
        <HowToPlayButton gameId="flagQuiz" />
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

function Scoreboard({ players, showPayments = false }) {
  return (
    <section className="space-y-2 rounded-2xl border bg-white/85 p-4">
      <h2 className="font-bold text-slate-800">
        {showPayments ? "Puntos y pagos" : "Marcador"}
      </h2>
      {players.map((player) => (
        <div
          key={player.id}
          className="flex items-center justify-between gap-3 rounded-lg bg-slate-100 px-3 py-2"
        >
          <span className="font-semibold text-slate-900">{player.name}</span>
          <span className="flex gap-3 text-sm">
            <span className="font-black text-blue-800">
              {player.points} {player.points === 1 ? "punto" : "puntos"}
            </span>
            {showPayments && (
              <span className="font-bold text-rose-700">
                {player.payments}{" "}
                {player.payments === 1 ? "pago" : "pagos"}
              </span>
            )}
          </span>
        </div>
      ))}
    </section>
  );
}

export default function FlagQuizScreen({ onBack }) {
  const [loadedFlagCode, setLoadedFlagCode] = useState("");
  const [failedFlagCode, setFailedFlagCode] = useState("");
  const [imageRetry, setImageRetry] = useState(0);
  const game = useFlagQuizGame();
  const {
    isLoadingFlags,
    flagLoadError,
    players,
    activePlayers,
    playerMode,
    difficulty,
    includePreviousDifficulties,
    availableFlags,
    questionCount,
    currentQuestion,
    currentPlayer,
    currentPlayerQuestion,
    questionIndex,
    phase,
    selectedOptionCode,
    lastAnswerCorrect,
    roundNumber,
    roundsPlayed,
    roulette,
    actions,
    difficultyLevels,
  } = game;
  const isGroupMode = playerMode === "group";
  const containerClass =
    "space-y-5 rounded-2xl border border-white/50 bg-white/85 p-5 shadow-xl backdrop-blur-sm";
  const currentFlagCode = currentQuestion?.country.code;
  const currentFlagLoaded =
    currentFlagCode !== undefined && loadedFlagCode === currentFlagCode;
  const currentFlagFailed =
    currentFlagCode !== undefined && failedFlagCode === currentFlagCode;
  const requiredFlagCount = isGroupMode ? 4 : questionCount;
  const canStartGame =
    !isLoadingFlags &&
    !flagLoadError &&
    availableFlags.length >= requiredFlagCount;
  const canFinishGroupGame =
    isGroupMode && roundsPlayed > 0 && questionIndex === 0;
  const winningPlayer =
    playerMode === "duo"
      ? players[0].points === players[1].points
        ? null
        : players[0].points > players[1].points
          ? players[0]
          : players[1]
      : null;
  const difficultyName =
    difficultyLevels.find((level) => level.id === difficulty)?.name ??
    difficultyLevels[0].name;
  const rouletteWinner =
    players.find((player) => player.id === roulette.winnerId) ?? null;

  function retryFlagImage() {
    setFailedFlagCode("");
    setImageRetry((previous) => previous + 1);
  }

  function finishGroupGame() {
    if (!canFinishGroupGame) return;
    if (
      window.confirm(
        "Vas a terminar la partida y hacer la ruleta entre los tres jugadores con menos puntos (incluidos los empates en el corte). Quien salga paga x3. ¿Continuar?"
      )
    ) {
      actions.openFinalRoulette();
    }
  }

  const finishGroupButton = isGroupMode && (
    <button
      onClick={finishGroupGame}
      disabled={!canFinishGroupGame}
      className="w-full rounded-xl bg-rose-600 px-4 py-3 font-bold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-400"
    >
      {canFinishGroupGame
        ? "Finalizar partida y tirar la ruleta"
        : "Ruleta final disponible al inicio de una ronda (desde la segunda)"}
    </button>
  );

  if (phase === "roulette") {
    return (
      <RouletteModal
        roulette={roulette}
        onSpin={actions.spinRoulette}
        onBackToLobby={actions.returnFromRoulette}
        backLabel="Ver resumen"
        title="Ruleta final de perdedores"
        description="Entre los tres jugadores con menos puntos; los empates en el corte también entran. Quien salga paga x3."
        candidateScoreLabel="puntos"
        paymentLabel="PAGA TRIPLE!"
        paymentEmoji="🍺🍺🍺"
        disableBackWhileSpinning
        gameId="flagQuiz"
      />
    );
  }

  if (phase === "lobby") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} />
        <p className="text-slate-700">
          Adivina el país de cada bandera. En solitario son 15 preguntas; en
          duelo, 10 para cada jugador; en grupo, se juega por rondas.
        </p>

        <fieldset className="space-y-2">
          <legend className="font-bold text-slate-800">Modo de juego</legend>
          {[
            { id: "solo", label: "Una persona" },
            { id: "duo", label: "Dos personas" },
            { id: "group", label: "En grupo (mínimo 3)" },
          ].map((mode) => (
            <label
              key={mode.id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${
                playerMode === mode.id
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 bg-white/70"
              }`}
            >
              <input
                type="radio"
                name="flag-quiz-mode"
                value={mode.id}
                checked={playerMode === mode.id}
                onChange={() => actions.setPlayerMode(mode.id)}
                className="h-4 w-4 accent-blue-600"
              />
              <span className="font-semibold text-slate-900">{mode.label}</span>
            </label>
          ))}
        </fieldset>

        {isGroupMode && (
          <section className="space-y-2">
            <h2 className="font-bold text-slate-800">
              Jugadores (mínimo {MIN_GROUP_PLAYERS})
            </h2>
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {players.map((player) => (
                <div key={player.id} className="flex items-center gap-2">
                  <input
                    value={player.name}
                    onChange={(event) =>
                      actions.updatePlayerName(player.id, event.target.value)
                    }
                    aria-label={`Nombre del jugador ${player.id}`}
                    className="min-w-0 flex-1 rounded-lg bg-blue-100 px-3 py-2 font-semibold text-slate-900"
                  />
                  {players.length > MIN_GROUP_PLAYERS && (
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
              className="w-full rounded-lg bg-blue-600 px-3 py-2 font-bold text-white hover:bg-blue-700"
            >
              + Añadir jugador
            </button>
          </section>
        )}

        {playerMode === "duo" && (
          <section className="space-y-2">
            <h2 className="font-bold text-slate-800">Nombres</h2>
            {activePlayers.map((player) => (
              <label key={player.id} className="block">
                <span className="sr-only">Nombre del jugador {player.id}</span>
                <input
                  value={player.name}
                  onChange={(event) =>
                    actions.updatePlayerName(player.id, event.target.value)
                  }
                  aria-label={`Nombre del jugador ${player.id}`}
                  className="w-full rounded-lg bg-blue-100 px-3 py-2 font-semibold text-slate-900"
                />
              </label>
            ))}
          </section>
        )}

        <section className="space-y-2">
          <h2 className="font-bold text-slate-800">Dificultad</h2>
          {isGroupMode ? (
            <p className="rounded-xl bg-violet-50 p-3 text-sm text-violet-950">
              Empieza en Fácil y sube un nivel cada dos rondas. Si todas las
              personas aciertan en una ronda, la dificultad sube inmediatamente.
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {difficultyLevels.map((level) => (
                <label
                  key={level.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 ${
                    difficulty === level.id
                      ? "border-violet-600 bg-violet-50"
                      : "border-slate-200 bg-white/70"
                  }`}
                >
                  <input
                    type="radio"
                    name="flag-quiz-difficulty"
                    value={level.id}
                    checked={difficulty === level.id}
                    onChange={() => actions.setDifficulty(level.id)}
                    className="mt-1 h-4 w-4 accent-violet-600"
                  />
                  <span>
                    <span className="block font-bold text-slate-900">
                      {level.id}. {level.name}
                    </span>
                    <span className="text-sm text-slate-600">
                      {level.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          )}
          {(isGroupMode || difficulty > 1) && (
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-violet-200 bg-violet-50 p-3">
              <input
                type="checkbox"
                checked={includePreviousDifficulties}
                onChange={(event) =>
                  actions.setIncludePreviousDifficulties(event.target.checked)
                }
                className="mt-1 h-4 w-4 accent-violet-600"
              />
              <span>
                <span className="block font-semibold text-violet-950">
                  Añadir dificultades anteriores
                </span>
                <span className="text-sm text-violet-800">
                  {isGroupMode
                    ? "Al subir de nivel, mezcla las banderas con las de niveles anteriores."
                    : "Mezcla este nivel con todos los anteriores."}
                </span>
              </span>
            </label>
          )}
        </section>

        {isLoadingFlags ? (
          <p
            className="rounded-xl bg-blue-50 p-3 text-center font-semibold text-blue-900"
            role="status"
          >
            Cargando banderas…
          </p>
        ) : flagLoadError ? (
          <div
            className="space-y-2 rounded-xl bg-rose-50 p-3 text-center text-rose-900"
            role="alert"
          >
            <p>No se pudieron cargar las banderas: {flagLoadError}</p>
            <button
              onClick={actions.loadFlags}
              className="rounded-lg bg-rose-700 px-4 py-2 font-bold text-white hover:bg-rose-800"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <p className="text-center text-sm font-semibold text-slate-600">
            {availableFlags.length} banderas disponibles
            {isGroupMode ? " para empezar en Fácil." : " para esta selección."}
          </p>
        )}

        {!isLoadingFlags &&
          !flagLoadError &&
          availableFlags.length < requiredFlagCount && (
            <p
              className="text-center text-sm font-semibold text-rose-700"
              role="alert"
            >
              No hay suficientes banderas para esta partida. Activa las
              dificultades anteriores.
            </p>
          )}

        <button
          onClick={actions.startGame}
          disabled={!canStartGame}
          className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white shadow hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Empezar partida
        </button>
      </main>
    );
  }

  if (
    isGroupMode &&
    phase === "feedback" &&
    !lastAnswerCorrect &&
    currentQuestion
  ) {
    return (
      <main className="space-y-5 rounded-2xl border-2 border-rose-500 bg-rose-100 p-5 shadow-xl">
        <GameHeader
          onBack={onBack}
          subtitle={`Ronda ${roundNumber} · ${currentPlayer?.name}`}
        />
        <section
          className="animate-scale-up space-y-3 rounded-2xl bg-rose-200 p-8 text-center text-rose-950"
          aria-live="assertive"
        >
          <h2 className="text-3xl font-black">¡Has fallado!</h2>
          <p className="text-2xl font-black">Pagas x1</p>
          <p>
            La respuesta era{" "}
            <strong>{currentQuestion.country.name}</strong>.
          </p>
        </section>
        <button
          onClick={actions.continueGame}
          className="w-full rounded-xl bg-rose-700 px-4 py-3 text-lg font-bold text-white hover:bg-rose-800"
        >
          {questionIndex + 1 === activePlayers.length
            ? "Siguiente ronda"
            : "Siguiente jugador"}
        </button>
        {finishGroupButton}
      </main>
    );
  }

  if ((phase === "playing" || phase === "feedback") && currentQuestion) {
    const subtitle =
      playerMode === "solo"
        ? `Bandera ${questionIndex + 1} de ${questionCount}`
        : playerMode === "duo"
          ? `${currentPlayer?.name} · Bandera ${currentPlayerQuestion} de 10`
          : `Ronda ${roundNumber} · Dificultad ${difficulty} (${difficultyName})`;

    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle={subtitle} />

        {playerMode === "duo" && <Scoreboard players={activePlayers} />}
        {isGroupMode && (
          <>
            <p className="text-center font-semibold text-slate-700">
              Turno de {currentPlayer?.name} · {currentPlayerQuestion} de{" "}
              {activePlayers.length}
            </p>
            <Scoreboard players={activePlayers} showPayments />
          </>
        )}

        <section className="space-y-4 text-center">
          {isGroupMode ? (
            <p className="font-bold text-violet-800">
              Dificultad {difficulty}: {difficultyName}
            </p>
          ) : (
            <progress
              value={questionIndex + 1}
              max={questionCount}
              aria-label={`Progreso: bandera ${questionIndex + 1} de ${questionCount}`}
              className="h-3 w-full accent-blue-600"
            />
          )}
          <div className="relative flex min-h-56 items-center justify-center rounded-2xl border bg-white p-5">
            <img
              key={`${currentQuestion.country.code}-${imageRetry}`}
              src={currentQuestion.country.flagUrl}
              alt="Bandera que debes adivinar"
              className="max-h-48 w-full object-contain"
              onLoad={() => setLoadedFlagCode(currentQuestion.country.code)}
              onError={() => setFailedFlagCode(currentQuestion.country.code)}
            />
            {!currentFlagLoaded && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-white/95 p-4 text-center"
                role={currentFlagFailed ? "alert" : "status"}
              >
                {currentFlagFailed ? (
                  <>
                    <p className="font-semibold text-rose-800">
                      No se pudo cargar la bandera.
                    </p>
                    <button
                      onClick={retryFlagImage}
                      className="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700"
                    >
                      Reintentar
                    </button>
                  </>
                ) : (
                  <p className="font-semibold text-slate-600">
                    Cargando bandera…
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((option) => {
              const isCorrectOption =
                phase === "feedback" &&
                option.code === currentQuestion.country.code;
              const isWrongSelection =
                phase === "feedback" &&
                option.code === selectedOptionCode &&
                !lastAnswerCorrect;
              return (
                <button
                  key={option.code}
                  onClick={() => actions.submitAnswer(option.code)}
                  disabled={phase === "feedback" || !currentFlagLoaded}
                  className={`rounded-xl border-2 px-4 py-3 text-left font-bold transition disabled:cursor-default ${
                    isCorrectOption
                      ? "border-green-600 bg-green-100 text-green-950"
                      : isWrongSelection
                        ? "border-rose-500 bg-rose-100 text-rose-950"
                        : "border-slate-200 bg-white text-slate-900 hover:border-blue-400"
                  }`}
                >
                  {option.name}
                </button>
              );
            })}
          </div>
        </section>

        {phase === "feedback" && (
          <section
            className={`space-y-3 rounded-xl p-4 text-center ${
              lastAnswerCorrect
                ? "bg-green-100 text-green-950"
                : "bg-amber-100 text-amber-950"
            }`}
            aria-live="polite"
          >
            <p className="text-xl font-black">
              {lastAnswerCorrect
                ? playerMode === "solo"
                  ? "¡Correcto!"
                  : "¡Correcto! +100 puntos"
                : "No era esa"}
            </p>
            {!lastAnswerCorrect && (
              <p>
                La respuesta era{" "}
                <strong>{currentQuestion.country.name}</strong>.
              </p>
            )}
            <button
              onClick={actions.continueGame}
              className="w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white hover:bg-blue-700"
            >
              {isGroupMode
                ? questionIndex + 1 === activePlayers.length
                  ? "Siguiente ronda"
                  : "Siguiente jugador"
                : questionIndex + 1 === questionCount
                  ? "Ver resultado"
                  : "Siguiente bandera"}
            </button>
          </section>
        )}
        {finishGroupButton}
      </main>
    );
  }

  if (phase === "summary") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Partida terminada" />
        {playerMode === "solo" ? (
          <section className="rounded-2xl border-2 border-blue-200 bg-blue-50 p-6 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-800">
              Banderas acertadas
            </p>
            <p className="mt-2 text-5xl font-black text-slate-900">
              {players[0].correct} de 15
            </p>
          </section>
        ) : playerMode === "duo" ? (
          <>
            <section
              className={`rounded-2xl border-2 p-5 text-center ${
                winningPlayer
                  ? "border-amber-300 bg-amber-50"
                  : "border-blue-200 bg-blue-50"
              }`}
            >
              <p className="text-sm font-bold uppercase tracking-widest text-slate-700">
                {winningPlayer ? "Gana" : "Empate"}
              </p>
              {winningPlayer && (
                <h2 className="mt-2 text-3xl font-black text-slate-900">
                  {winningPlayer.name}
                </h2>
              )}
            </section>
            <Scoreboard players={activePlayers} />
          </>
        ) : (
          <>
            <section className="grid gap-3 rounded-2xl border-2 border-violet-200 bg-violet-50 p-5 text-center sm:grid-cols-2">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-violet-800">
                  Rondas jugadas
                </p>
                <p className="mt-1 text-3xl font-black text-slate-900">
                  {roundsPlayed}
                </p>
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-violet-800">
                  Dificultad al terminar
                </p>
                <p className="mt-1 text-3xl font-black text-slate-900">
                  {difficulty}. {difficultyName}
                </p>
              </div>
            </section>
            {rouletteWinner && (
              <p className="rounded-xl bg-rose-100 p-3 text-center font-bold text-rose-900">
                {rouletteWinner.name} paga x3 por la ruleta final.
              </p>
            )}
            <Scoreboard players={activePlayers} showPayments />
          </>
        )}
        <button
          onClick={actions.returnToLobby}
          className="w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white hover:bg-blue-700"
        >
          Volver a la lobby
        </button>
      </main>
    );
  }

  return null;
}
