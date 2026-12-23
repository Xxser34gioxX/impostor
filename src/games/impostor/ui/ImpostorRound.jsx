import React, { useRef, useState } from "react";

function PlayerCardPage({ player, round, showClassForAll, onReveal, onBack }) {
  return (
    <div
      className="fixed inset-0 z-40 flex min-h-screen flex-col items-center overflow-y-auto bg-slate-900/70 p-4 text-white backdrop-blur-sm"
    >
      <header className="flex w-full max-w-xl items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="rounded-lg bg-white/15 px-4 py-2 font-semibold hover:bg-white/25"
        >
          ← Jugadores
        </button>
        <span className="text-sm text-slate-300">Carta privada</span>
      </header>

      <main className="my-auto w-full max-w-md py-10">
        <section className="animate-scale-up rounded-3xl bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-blue-700">
            Turno de
          </p>
          <h1 className="mt-2 break-words text-center text-4xl font-black sm:text-5xl">
            {player.name}
          </h1>
          <p className="mt-5 text-center font-semibold">
            Categoría:{" "}
            <span className="text-blue-700">
              {showClassForAll ? round.word?.category : "???"}
            </span>
          </p>
          <div className="mt-6">
            <DraggableRoleCard
              player={player}
              round={round}
              onReveal={onReveal}
            />
          </div>
        </section>
      </main>
    </div>
  );
}

function DraggableRoleCard({ player, round, onReveal }) {
  const trackRef = useRef(null);
  const startXRef = useRef(null);
  const availableTravelRef = useRef(1);
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState(0);
  const [revealedThisVisit, setRevealedThisVisit] = useState(false);
  const isImpostor = round.impostorIds.includes(player.id);

  function reveal() {
    onReveal(player.id);
    setRevealedThisVisit(true);
  }

  function getPosition(clientX) {
    if (!trackRef.current || startXRef.current === null) return 0;
    return Math.min(
      100,
      Math.max(
        0,
        ((clientX - startXRef.current) / availableTravelRef.current) * 100
      )
    );
  }

  function startDrag(event) {
    if (revealedThisVisit) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();
    startXRef.current = event.clientX;
    const bounds = trackRef.current.getBoundingClientRect();
    availableTravelRef.current = Math.max(1, bounds.right - event.clientX);
    isDraggingRef.current = true;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (isDraggingRef.current) setPosition(getPosition(event.clientX));
  }

  function finishDrag(event) {
    if (!isDraggingRef.current) return;
    const finalPosition = getPosition(event.clientX);
    isDraggingRef.current = false;
    startXRef.current = null;
    setPosition(0);
    setIsDragging(false);
    if (finalPosition >= 92) reveal();
  }

  function cancelDrag() {
    isDraggingRef.current = false;
    startXRef.current = null;
    setPosition(0);
    setIsDragging(false);
  }

  function handleKeyDown(event) {
    if (revealedThisVisit) return;
    if (event.key === "Home") {
      setPosition(0);
    } else if (event.key === "End") {
      setPosition(0);
      reveal();
    } else if (event.key === "ArrowRight") {
      const next = Math.min(100, position + 20);
      if (next === 100) {
        setPosition(0);
        reveal();
      } else {
        setPosition(next);
      }
    } else if (event.key === "ArrowLeft") {
      setPosition(Math.max(0, position - 20));
    }
  }

  function resetKeyboardDrag(event) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      setPosition(0);
    }
  }

  return (
    <div>
      <div
        ref={trackRef}
      className="relative h-72 overflow-hidden rounded-3xl border-2 border-blue-200 bg-blue-50 shadow-inner"
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-rose-100 p-6 text-center">
        {isImpostor ? (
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
        )}
      </div>
      <button
        type="button"
        role="slider"
        aria-label="Arrastrar la tarjeta para revelar el rol"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        aria-valuetext={
          revealedThisVisit
            ? "Revelado"
            : position === 0
              ? "Oculto"
              : `${Math.round(position)} por ciento revelado`
        }
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={cancelDrag}
        onKeyDown={handleKeyDown}
        onKeyUp={resetKeyboardDrag}
        className="absolute inset-0 z-10 flex touch-none select-none flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-800 p-6 text-white shadow-xl"
        style={{
          transform: `translateX(${position}%)`,
          transition: isDragging ? "none" : "transform 220ms ease-out",
        }}
      >
        {revealedThisVisit ? (
          isImpostor ? (
            <span className="text-3xl font-black">ERES IMPOSTOR</span>
          ) : (
            <span className="text-center">
              <span className="block text-sm font-semibold text-blue-100">
                Tu palabra
              </span>
              <span className="mt-1 block break-words text-3xl font-black">
                {round.word?.word}
              </span>
            </span>
          )
        ) : (
          <>
            <span aria-hidden="true" className="text-7xl font-black">
              ?
            </span>
            <span className="mt-3 text-sm font-bold uppercase tracking-widest text-blue-100">
              {player.name}
            </span>
          </>
        )}
      </button>
      </div>
      <p className="mt-5 text-center font-semibold text-slate-700">
        Desliza para ver tu rol
      </p>
    </div>
  );
}

export default function ImpostorRound({
  players,
  round,
  settings,
  cardPlayerId,
  revealImpostors,
  revealStarter,
  actions,
}) {
  const orderedPlayers =
    settings.gameDirection === "RTL" ? [...players].reverse() : players;
  const activePlayers = players.filter(
    (player) => !round.eliminated.includes(player.id)
  );
  const selectedPlayer = players.find((player) => player.id === cardPlayerId);

  if (cardPlayerId !== null) {
    return (
      <PlayerCardPage
        key={cardPlayerId}
        player={selectedPlayer}
        round={round}
        showClassForAll={settings.showClassForAll}
        onReveal={actions.revealPlayer}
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
        <button
          onClick={actions.returnToLobby}
          className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Ir al menú
        </button>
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
          <p>
            Sentido:{" "}
            <strong>
              {settings.gameDirection === "LTR"
                ? "De izquierda a derecha"
                : "De derecha a izquierda"}
            </strong>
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
        <button
          onClick={actions.toggleRevealImpostors}
          className="min-w-36 flex-1 rounded bg-rose-600 px-3 py-2 font-semibold text-white"
        >
          {revealImpostors ? "Ocultar impostores" : "Revelar impostores"}
        </button>
        <button
          onClick={actions.revealStarterInfo}
          className="min-w-36 flex-1 rounded bg-green-600 px-3 py-2 font-semibold text-white"
        >
          {revealStarter ? "Información revelada" : "Revelar quién empieza"}
        </button>
        <button
          onClick={actions.nextRound}
          className="min-w-36 flex-1 rounded bg-violet-600 px-3 py-2 font-semibold text-white"
        >
          Siguiente partida
        </button>
      </div>

    </div>
  );
}
