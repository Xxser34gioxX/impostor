import React from "react";
import RouletteModal from "../../AnonimusGame/ui/RouletteModal";
import HowToPlayButton from "../../../ui/HowToPlayButton";
import { useChistosoGame } from "../hooks/useChistosoGame";

const MIN_PLAYERS = 3;

const MODES = [
  { id: "normal", title: "Normal", description: "Humor cotidiano para todo el grupo." },
  { id: "picante", title: "Picante", description: "Preguntas de coqueteo y situaciones atrevidas." },
  { id: "absurdo", title: "Absurdo", description: "Preguntas disparatadas y respuestas surrealistas." },
  { id: "todos", title: "Todos", description: "Preguntas de todas las categorías." },
];

function GameHeader({ onBack, subtitle }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-slate-900">El Chistoso</h1>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
      </div>
      <div className="flex gap-2">
        <HowToPlayButton gameId="chistoso" />
        {onBack && (
          <button
            onClick={onBack}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
          >
            Inicio
          </button>
        )}
      </div>
    </header>
  );
}

function Scoreboard({ players }) {
  const ranking = [...players].sort(
    (a, b) => b.points - a.points || a.payments - b.payments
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
              {player.points} puntos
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

function RoundAnswers({ round, players }) {
  const payer =
    round.payerId === null
      ? null
      : players.find((player) => player.id === round.payerId);
  return (
    <section className="space-y-3">
      {round.answers.map((answer) => {
        const player = players.find((item) => item.id === answer.playerId);
        const isPayer = answer.playerId === round.payerId;
        const isRouletteCandidate =
          round.payerId === null &&
          round.lowVotePlayerIds.includes(answer.playerId);
        return (
          <article
            key={answer.playerId}
            className={`rounded-xl border p-4 ${
              isPayer
                ? "border-rose-300 bg-rose-50"
                : isRouletteCandidate
                  ? "border-amber-300 bg-amber-50"
                  : "border-slate-200 bg-white/85"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900">{player?.name}</h3>
              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-900">
                {answer.votes} {answer.votes === 1 ? "voto" : "votos"}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-slate-800">
              {answer.text}
            </p>
            <p className="mt-2 text-sm font-semibold text-amber-800">
              +{answer.votes * 100} puntos
            </p>
            {isPayer && (
              <p className="mt-3 font-black text-rose-800">
                Le toca pagar doble
              </p>
            )}
            {isRouletteCandidate && (
              <p className="mt-3 font-black text-amber-900">
                Candidato a la ruleta x2
              </p>
            )}
          </article>
        );
      })}
      {round.lowestTieCount > 1 && payer && (
        <p className="rounded-xl bg-amber-100 p-3 text-center font-semibold text-amber-950">
          Hubo empate con menos votos; la ruleta x2 eligió a {payer.name}.
        </p>
      )}
      {round.lowestTieCount > 1 && !payer && (
        <p className="rounded-xl bg-amber-100 p-3 text-center font-semibold text-amber-950">
          Empate en el mínimo: la ruleta x2 decidirá quién paga.
        </p>
      )}
    </section>
  );
}

export default function ChistosoScreen({ onBack }) {
  const game = useChistosoGame();
  const {
    players,
    mode,
    phase,
    question,
    questionNumber,
    currentAnswerer,
    currentVoter,
    turnIndex,
    totalPlayers,
    draft,
    anonymousAnswers,
    selectedAnswerId,
    results,
    history,
    roulette,
    finalRouletteDone,
    finalPayerId,
    actions,
  } = game;

  const containerClass =
    "space-y-5 rounded-2xl border border-white/50 bg-white/85 p-5 shadow-xl backdrop-blur-sm";

  if (phase === "loserRoulette") {
    return (
      <RouletteModal
        roulette={roulette}
        onSpin={actions.spinRoulette}
        onBackToLobby={actions.returnFromLoserRoulette}
        backLabel="Volver a resultados"
        title="Ruleta de perdedores"
        description="Sorteo entre quienes tuvieron menos votos. El elegido paga doble."
        candidateScoreLabel="votos"
        paymentLabel="PAGA DOBLE!"
        paymentEmoji="🍺🍺"
        disableBackWhileSpinning
        gameId="chistoso"
      />
    );
  }

  if (phase === "finalRoulette") {
    return (
      <RouletteModal
        roulette={roulette}
        onSpin={actions.spinRoulette}
        title="Ruleta final — menos puntos"
        description="Sorteo entre quienes tienen menos puntos. El elegido paga triple."
        candidateScoreLabel="puntos"
        paymentLabel="PAGA TRIPLE!"
        paymentEmoji="🍺🍺🍺"
        disableBackWhileSpinning
        backLabel="Volver al lobby"
        onBackToLobby={actions.returnToLobby}
        gameId="chistoso"
      />
    );
  }

  if (phase === "lobby") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} />
        <p className="text-slate-700">
          Cada jugador responde a la misma pregunta en secreto. Después veréis
          las respuestas anónimas y votaréis la que más gracia os haga.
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
                  placeholder={`Jugador ${player.id}`}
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
        <fieldset className="space-y-3">
          <legend className="font-bold text-slate-800">Modo de preguntas</legend>
          {MODES.map((item) => (
            <label
              key={item.id}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
                mode === item.id
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 bg-white/70 hover:border-blue-300"
              }`}
            >
              <input
                type="radio"
                name="chistoso-mode"
                value={item.id}
                checked={mode === item.id}
                onChange={() => actions.setMode(item.id)}
                className="mt-1 h-4 w-4 accent-blue-600"
              />
              <span>
                <span className="block font-bold text-slate-900">
                  {item.title}
                </span>
                <span className="text-sm text-slate-600">
                  {item.description}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <button
          onClick={actions.startRound}
          disabled={players.length < MIN_PLAYERS}
          className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white shadow transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Empezar partida
        </button>
      </main>
    );
  }

  if (phase === "answerIntro") {
    return (
      <main className={containerClass}>
        <GameHeader
          onBack={onBack}
          subtitle={`${MODES.find((item) => item.id === mode)?.title ?? "Normal"} · Ronda ${questionNumber}`}
        />
        <section
          key={`answer-${currentAnswerer?.id}`}
          className="animate-scale-up space-y-5 rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100 p-8 text-center shadow-lg"
          aria-live="polite"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
            Turno {turnIndex + 1} de {totalPlayers}
          </p>
          <p className="text-lg font-semibold text-slate-600">Pasa el móvil a</p>
          <h2 className="break-words text-4xl font-black text-slate-900">
            {currentAnswerer?.name}
          </h2>
          <button
            onClick={actions.beginAnswer}
            className="rounded-xl bg-blue-600 px-8 py-3 text-lg font-bold text-white shadow transition hover:bg-blue-700 active:scale-95"
          >
            Ya estoy listo
          </button>
        </section>
      </main>
    );
  }

  if (phase === "answering") {
    return (
      <main className={containerClass}>
        <GameHeader
          onBack={onBack}
          subtitle={`Responde: ${currentAnswerer?.name}`}
        />
        <section className="space-y-4">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
              Pregunta {questionNumber}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              {question}
            </h2>
          </div>
          <label className="block space-y-2">
            <span className="font-semibold text-slate-800">
              Escribe tu respuesta. Los demás no la verán hasta la votación.
            </span>
            <textarea
              autoFocus
              value={draft}
              onChange={(event) => actions.setDraft(event.target.value)}
              maxLength={280}
              rows={4}
              aria-label="Tu respuesta"
              className="w-full resize-y rounded-xl border-2 border-blue-200 bg-white p-3 text-lg text-slate-900 outline-none focus:border-blue-500"
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-500">{draft.length}/280</span>
            <button
              onClick={actions.submitAnswer}
              disabled={!draft.trim()}
              className="rounded-xl bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              Enviar respuesta
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (phase === "voteIntro") {
    return (
      <main className={containerClass}>
        <GameHeader
          onBack={onBack}
          subtitle="Votación anónima"
        />
        <section
          key={`vote-${currentVoter?.id}`}
          className="animate-scale-up space-y-5 rounded-3xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-100 p-8 text-center shadow-lg"
          aria-live="polite"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-violet-700">
            Votante {turnIndex + 1} de {totalPlayers}
          </p>
          <p className="text-lg font-semibold text-slate-600">Pasa el móvil a</p>
          <h2 className="break-words text-4xl font-black text-slate-900">
            {currentVoter?.name}
          </h2>
          <p className="text-slate-700">
            Elige la respuesta que más gracia te haga. También puedes votar la
            tuya.
          </p>
          <button
            onClick={actions.beginVote}
            className="rounded-xl bg-violet-600 px-8 py-3 text-lg font-bold text-white shadow transition hover:bg-violet-700 active:scale-95"
          >
            Estoy listo
          </button>
        </section>
      </main>
    );
  }

  if (phase === "voting") {
    return (
      <main className={containerClass}>
        <GameHeader
          onBack={onBack}
          subtitle={`Vota: ${currentVoter?.name}`}
        />
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-center">
          <h2 className="font-extrabold text-slate-900">{question}</h2>
        </div>
        <p className="text-center text-sm font-semibold text-slate-700">
          Respuestas anónimas · Voto {turnIndex + 1} de {totalPlayers}
        </p>
        <section className="space-y-3">
          {anonymousAnswers.map((answer, index) => (
            <button
              key={answer.playerId}
              onClick={() => actions.selectAnswer(answer.playerId)}
              aria-pressed={selectedAnswerId === answer.playerId}
              className={`w-full rounded-xl border-2 p-4 text-left transition ${
                selectedAnswerId === answer.playerId
                  ? "border-violet-600 bg-violet-100"
                  : "border-slate-200 bg-white/90 hover:border-violet-300"
              }`}
            >
              <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-violet-700">
                Respuesta {index + 1}
              </span>
              <span className="whitespace-pre-wrap break-words text-slate-900">
                {answer.text}
              </span>
            </button>
          ))}
        </section>
        <button
          onClick={actions.castVote}
          disabled={selectedAnswerId === null}
          className="w-full rounded-xl bg-violet-600 px-4 py-3 text-lg font-bold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Confirmar voto
        </button>
      </main>
    );
  }

  if (phase === "results" && results) {
    const payer = players.find((player) => player.id === results.payerId);
    return (
      <main className={containerClass}>
        <GameHeader
          onBack={onBack}
          subtitle={`Resultados · Ronda ${results.questionNumber}`}
        />
        <section
          className="animate-scale-up rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-center"
          aria-live="polite"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-amber-800">
            {payer ? "Resultado de la ruleta x2" : "Votación terminada"}
          </p>
          <h2 className="mt-2 text-3xl font-black text-slate-900">
            {payer ? payer.name : "Respuestas reveladas"}
          </h2>
          <p className="mt-2 text-xl font-black text-rose-700">
            {payer
              ? "¡Le toca pagar doble!"
              : "Los votos recibidos suman 100 puntos cada uno."}
          </p>
          <p className="mt-3 text-sm text-slate-700">{results.question}</p>
        </section>
        <RoundAnswers round={results} players={players} />
        <Scoreboard players={players} />
        {payer ? (
          <div className="flex flex-wrap gap-3">
            <button
              onClick={actions.nextRound}
              className="flex-1 rounded-xl bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700"
            >
              Jugar otra ronda
            </button>
            <button
              onClick={actions.finishGame}
              className="rounded-xl bg-slate-800 px-4 py-3 font-semibold text-white hover:bg-slate-900"
            >
              Ir al resumen final
            </button>
          </div>
        ) : (
          <button
            onClick={actions.openLoserRoulette}
            className="w-full rounded-xl bg-rose-600 px-4 py-3 text-lg font-bold text-white hover:bg-rose-700"
          >
            Tirar ruleta de perdedores (paga x2)
          </button>
        )}
      </main>
    );
  }

  if (phase === "finished") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Resumen de la partida" />
        <Scoreboard players={players} />
        <section className="space-y-5">
          {history.map((round) => (
            <article
              key={round.questionNumber}
              className="space-y-3 rounded-2xl border bg-white/70 p-4"
            >
              <h2 className="font-bold text-slate-900">
                Ronda {round.questionNumber}: {round.question}
              </h2>
              <RoundAnswers round={round} players={players} />
            </article>
          ))}
        </section>
        {finalPayerId !== null && (
          <p className="rounded-xl bg-rose-100 p-3 text-center font-bold text-rose-900">
            Ruleta final: {players.find((player) => player.id === finalPayerId)?.name} paga triple.
          </p>
        )}
        {!finalRouletteDone && (
          <button
            onClick={() => {
              if (
                window.confirm(
                  "La partida terminará y se hará la ruleta final (paga x3). ¿Quieres continuar?"
                )
              ) {
                actions.openFinalRoulette();
              }
            }}
            className="w-full rounded-xl bg-rose-600 px-4 py-3 text-lg font-bold text-white hover:bg-rose-700"
          >
            Acabar partida (ruleta final x3)
          </button>
        )}
      </main>
    );
  }

  return null;
}
