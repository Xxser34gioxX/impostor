import React from "react";
import PrivateRoleCardPage from "../../../ui/PrivateRoleCardPage";
import HowToPlayButton from "../../../ui/HowToPlayButton";

export default function ImpostorRound({
  players,
  round,
  settings,
  cardPlayerId,
  questionTurnPlayer,
  questionAnswers,
  draftQuestionAnswer,
  revealImpostors,
  revealStarter,
  actions,
}) {
  const orderedPlayers = players;
  const activePlayers = players.filter(
    (player) => !round.eliminated.includes(player.id)
  );
  const selectedPlayer = players.find((player) => player.id === cardPlayerId);
  const isImpostor = round.impostorIds.includes(selectedPlayer?.id);
  const isQuestionMode = round.gameMode === "questions";
  const assignedQuestion = isImpostor
    ? round.questions?.impostor
    : round.questions?.normal;
  const questionContent = (
    <span className="text-center">
      <span className="block text-sm font-semibold text-slate-600">
        Tu pregunta
      </span>
      <span className="mt-2 block break-words text-2xl font-black text-slate-900">
        {assignedQuestion}
      </span>
    </span>
  );
  const allWordCardsVisited = players.every((player) => player.clicked);

  function submitQuestionAnswer(event) {
    event.preventDefault();
    if (selectedPlayer) {
      actions.submitQuestionAnswer(selectedPlayer.id, draftQuestionAnswer);
    }
  }

  if (isQuestionMode) {
    if (cardPlayerId !== null) {
      return (
        <PrivateRoleCardPage
          key={cardPlayerId}
          gameId="impostor"
          playerName={selectedPlayer.name}
          revealType="question"
          backLabel="← Volver al turno"
          roleContent={questionContent}
          revealedContent={questionContent}
          revealedForm={
            <form onSubmit={submitQuestionAnswer} className="mt-5 space-y-3">
              <label className="block font-semibold text-slate-800">
                Tu respuesta
                <textarea
                  value={draftQuestionAnswer}
                  onChange={(event) =>
                    actions.setDraftQuestionAnswer(event.target.value)
                  }
                  aria-label={`Respuesta de ${selectedPlayer.name}`}
                  rows={3}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"
                  placeholder="Escribe tu respuesta…"
                />
              </label>
              <p className="text-sm text-slate-600">
                Tu respuesta no se mostrará hasta que todos hayan enviado la
                suya.
              </p>
              <button
                type="submit"
                disabled={!draftQuestionAnswer.trim()}
                className="w-full rounded-xl bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                Enviar respuesta
              </button>
            </form>
          }
          onReveal={() => actions.revealPlayer(selectedPlayer.id)}
          onBack={() => actions.setCardPlayerId(null)}
        />
      );
    }

    if (questionAnswers.length === players.length) {
      return (
        <div className="space-y-4 rounded-2xl border bg-white/80 p-4 shadow">
          <header className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold">Juego del Impostor</h1>
              <p className="text-sm text-slate-600">
                Preguntas y respuestas reveladas
              </p>
            </div>
            <div className="flex gap-2">
              <HowToPlayButton gameId="impostor" />
              <button
                onClick={actions.returnToLobby}
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
              >
                Ir al menú
              </button>
            </div>
          </header>

          <section className="space-y-3">
            {questionAnswers.map((submission) => {
              const player = players.find(
                (item) => item.id === submission.playerId
              );
              return (
                <article
                  key={submission.playerId}
                  className="space-y-2 rounded-xl border bg-white p-4"
                >
                  <h2 className="font-bold text-slate-900">
                    {player?.name}
                  </h2>
                  <p className="text-sm text-slate-600">
                    Pregunta: <strong>{submission.question}</strong>
                  </p>
                  <p className="break-words rounded-lg bg-blue-50 p-3 font-semibold text-slate-900">
                    {submission.answer}
                  </p>
                </article>
              );
            })}
          </section>

          <p className="text-center text-sm text-slate-700">
            Leed las respuestas y eliminad a quien parezca haber contestado a
            una pregunta distinta.
          </p>

          {revealImpostors && (
            <section className="rounded-xl border border-rose-200 bg-rose-50 p-3">
              <h2 className="font-bold text-rose-800">
                Información de impostores
              </h2>
              <p className="font-semibold">
                Impostores restantes: {round.remaining}
              </p>
              <ul className="my-2 list-inside list-disc">
                {round.impostorIds.map((id) => {
                  const player = players.find((item) => item.id === id);
                  return (
                    <li
                      key={id}
                      className={
                        round.eliminated.includes(id)
                          ? "text-rose-700 line-through"
                          : ""
                      }
                    >
                      {player?.name}
                    </li>
                  );
                })}
              </ul>
              <p>
                Pregunta del grupo:{" "}
                <strong>{round.questions.normal}</strong>
              </p>
              <p>
                Pregunta alternativa:{" "}
                <strong>{round.questions.impostor}</strong>
              </p>
            </section>
          )}

          <section>
            <h2 className="font-bold text-rose-700">Elimina a un jugador</h2>
            <ol className="mt-2 max-h-64 space-y-2 overflow-auto rounded-lg bg-white/70 p-2">
              {activePlayers.map((player, index) => (
                <li
                  key={player.id}
                  className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-0"
                >
                  <span>
                    <span className="mr-2 font-mono text-slate-400">
                      {index + 1}.
                    </span>
                    <span className="font-semibold">{player.name}</span>
                  </span>
                  <button
                    onClick={() => actions.eliminatePlayer(player.id)}
                    className="rounded bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                  >
                    Eliminar
                  </button>
                </li>
              ))}
            </ol>
          </section>

          {round.eliminated.length > 0 && (
            <button
              onClick={actions.toggleRevealImpostors}
              className="w-full rounded bg-rose-600 px-3 py-2 font-semibold text-white"
            >
              {revealImpostors ? "Ocultar impostores" : "Revelar impostores"}
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-4 rounded-2xl border bg-white/80 p-4 shadow">
        <header className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Juego del Impostor</h1>
            <p className="text-sm text-slate-600">
              Respuesta {questionAnswers.length + 1} de {players.length}
            </p>
          </div>
          <div className="flex gap-2">
            <HowToPlayButton gameId="impostor" />
            <button
              onClick={actions.returnToLobby}
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Ir al menú
            </button>
          </div>
        </header>
        <section
          key={questionTurnPlayer?.id}
          className="animate-scale-up space-y-4 rounded-2xl bg-violet-50 p-8 text-center"
          aria-live="polite"
        >
          <p className="font-bold uppercase tracking-widest text-violet-700">
            Pasa el móvil a
          </p>
          <h2 className="break-words text-4xl font-black text-slate-900">
            {questionTurnPlayer?.name}
          </h2>
          <p className="text-slate-700">
            Tu respuesta permanecerá oculta hasta que todos la hayan enviado.
          </p>
          <button
            onClick={() =>
              questionTurnPlayer &&
              actions.setCardPlayerId(questionTurnPlayer.id)
            }
            className="rounded-xl bg-violet-600 px-8 py-3 text-lg font-bold text-white hover:bg-violet-700"
          >
            Ver pregunta
          </button>
        </section>
      </div>
    );
  }

  if (cardPlayerId !== null) {
    return (
      <PrivateRoleCardPage
        key={cardPlayerId}
        gameId="impostor"
        playerName={selectedPlayer.name}
        detail={
          <p className="mt-5 text-center font-semibold">
            Categoría:{" "}
            <span className="text-blue-700">
              {settings.showClassForAll ? round.word?.category : "???"}
            </span>
          </p>
        }
        roleContent={
          isImpostor ? (
            <span className="text-3xl font-black text-rose-700">
              ERES IMPOSTOR
            </span>
          ) : (
            <span>
              <span className="block text-sm font-semibold text-slate-600">
                Tu palabra
              </span>
              <span className="mt-1 block break-words text-3xl font-black text-slate-900">
                {round.word?.word}
              </span>
            </span>
          )
        }
        revealedContent={
          isImpostor ? (
            <span className="text-3xl font-black">ERES IMPOSTOR</span>
          ) : (
            <span className="text-center">
              <span className="block text-sm font-semibold text-slate-600">
                Tu palabra
              </span>
              <span className="mt-1 block break-words text-3xl font-black text-slate-900">
                {round.word?.word}
              </span>
            </span>
          )
        }
        onReveal={() => actions.revealPlayer(selectedPlayer.id)}
        onBack={() => actions.setCardPlayerId(null)}
      />
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border bg-white/80 p-4 shadow">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Juego del Impostor</h1>
          <p className="text-sm text-slate-600">Jugadores: {players.length}</p>
        </div>
        <div className="flex gap-2">
          <HowToPlayButton gameId="impostor" />
          <button
            onClick={actions.returnToLobby}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Ir al menú
          </button>
        </div>
      </header>

      {revealImpostors && (
        <section className="rounded-xl border border-rose-200 bg-rose-50 p-3">
          <h2 className="font-bold text-rose-800">Información de impostores</h2>
          <p className="font-semibold">
            Impostores restantes: {round.remaining}
          </p>
          <ul className="my-2 list-inside list-disc">
            {round.impostorIds.map((id) => {
              const player = players.find((item) => item.id === id);
              return (
                <li
                  key={id}
                  className={
                    round.eliminated.includes(id)
                      ? "text-rose-700 line-through"
                      : ""
                  }
                >
                  {player?.name}
                </li>
              );
            })}
          </ul>
          <p>
            Categoría: <strong>{round.word.category}</strong>
          </p>
          <p>
            Palabra: <strong>{round.word.word}</strong>
          </p>
        </section>
      )}

      {revealStarter && (
        <section className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-3">
          <p className="font-semibold">
            Impostores restantes:{" "}
            <span className="font-bold">{round.remaining}</span>
          </p>
          <p>
            Categoría:{" "}
            <strong>
              {settings.showClassForAll ? round.word.category : "???"}
            </strong>
          </p>
          <p>
            Empieza: <strong>{round.starter}</strong>
          </p>
          <div>
            <h2 className="font-bold text-rose-700">Elimina a un jugador</h2>
            <ol className="mt-2 max-h-64 space-y-2 overflow-auto rounded-lg bg-white/70 p-2">
              {activePlayers.map((player, index) => (
                <li
                  key={player.id}
                  className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-0"
                >
                  <span>
                    <span className="mr-2 font-mono text-slate-400">
                      {index + 1}.
                    </span>
                    <span className="font-semibold">{player.name}</span>
                  </span>
                  <button
                    onClick={() => actions.eliminatePlayer(player.id)}
                    className="rounded bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                  >
                    Eliminar
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <p className="text-center text-sm text-slate-600">
        Pulsa una carta para que cada jugador vea su rol en privado.
      </p>
      <section className="max-h-72 overflow-auto rounded-xl border p-3">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {orderedPlayers.map((player) => (
            <button
              key={player.id}
              onClick={() => {
                actions.markPlayerVisited(player.id);
                actions.setCardPlayerId(player.id);
              }}
              aria-label={`Ver carta de ${player.name}`}
              className="flex flex-col items-center gap-1"
            >
              <span
                className={`flex h-16 w-16 items-center justify-center rounded-xl text-xl font-bold shadow transition ${
                  player.clicked
                    ? "scale-95 bg-green-800 text-white"
                    : "bg-green-200 text-green-950 hover:scale-105"
                }`}
              >
                {player.clicked ? "✓" : "?"}
              </span>
              <span className="w-full truncate text-center text-sm font-semibold">
                {player.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {round.eliminated.length > 0 && (
          <button
            onClick={actions.toggleRevealImpostors}
            className="min-w-36 flex-1 rounded bg-rose-600 px-3 py-2 font-semibold text-white"
          >
            {revealImpostors ? "Ocultar impostores" : "Revelar impostores"}
          </button>
        )}
        <button
          onClick={actions.revealStarterInfo}
          disabled={!allWordCardsVisited || revealStarter}
          className="min-w-36 flex-1 rounded bg-green-600 px-3 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {revealStarter ? "Información revelada" : "Revelar quién empieza"}
        </button>
        <button
          onClick={actions.nextRound}
          disabled={!allWordCardsVisited}
          className="min-w-36 flex-1 rounded bg-violet-600 px-3 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Siguiente partida
        </button>
      </div>
      {!allWordCardsVisited && (
        <p className="text-center text-sm font-semibold text-slate-600">
          Entrad en todas las cartas antes de revelar quién empieza o iniciar otra ronda.
        </p>
      )}

    </div>
  );
}
