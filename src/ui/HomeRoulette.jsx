import React, { useEffect, useRef, useState } from "react";

const COLORS = ["#ef4444", "#f59e0b", "#3b82f6"];

function createPlayers() {
  return Array.from({ length: 4 }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
  }));
}

export default function HomeRoulette() {
  const [isOpen, setIsOpen] = useState(false);
  const [players, setPlayers] = useState(createPlayers);
  const [discardSelected, setDiscardSelected] = useState(false);
  const [discardedIds, setDiscardedIds] = useState([]);
  const [wheelCandidates, setWheelCandidates] = useState([]);
  const [winnerId, setWinnerId] = useState(null);
  const [spinDeg, setSpinDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const spinTimer = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(spinTimer.current);
    },
    []
  );

  const eligiblePlayers = players.filter(
    (player) => !discardedIds.includes(player.id)
  );
  const winner = players.find((player) => player.id === winnerId);
  const nextDiscardedIds =
    discardSelected && winnerId !== null
      ? [...new Set([...discardedIds, winnerId])]
      : discardSelected
        ? discardedIds
        : [];
  const nextCandidates = players.filter(
    (player) => !nextDiscardedIds.includes(player.id)
  );
  const noMoreCandidates =
    hasStarted &&
    !spinning &&
    winnerId !== null &&
    discardSelected &&
    nextCandidates.length === 0;
  const candidatesToShow = hasStarted ? wheelCandidates : eligiblePlayers;
  const gradientStops = candidatesToShow
    .map((_, index) => {
      const slice = 360 / candidatesToShow.length;
      return `${COLORS[index % COLORS.length]} ${index * slice}deg ${(index + 1) * slice}deg`;
    })
    .join(", ");

  function resetSpin() {
    window.clearTimeout(spinTimer.current);
    setDiscardedIds([]);
    setWheelCandidates([]);
    setWinnerId(null);
    setSpinDeg(0);
    setSpinning(false);
    setHasStarted(false);
  }

  function closeModal() {
    if (spinning) return;
    resetSpin();
    setIsOpen(false);
  }

  function spin(candidates, startingRotation = spinDeg) {
    if (spinning || candidates.length === 0) return;

    const winnerIndex = Math.floor(Math.random() * candidates.length);
    const selectedPlayer = candidates[winnerIndex];
    const sliceAngle = 360 / candidates.length;
    const targetCenter = winnerIndex * sliceAngle + sliceAngle / 2;
    const nextDegrees =
      startingRotation + 5 * 360 + (360 - (targetCenter % 360));

    setWheelCandidates(candidates);
    setWinnerId(null);
    setSpinning(true);
    setSpinDeg(nextDegrees);
    spinTimer.current = window.setTimeout(() => {
      setWinnerId(selectedPlayer.id);
      setSpinning(false);
    }, 2600);
  }

  function startRoulette() {
    setDiscardedIds([]);
    setHasStarted(true);
    spin(players, 0);
  }

  function spinAgain() {
    if (spinning) return;

    setDiscardedIds(nextDiscardedIds);
    setWinnerId(null);
    if (nextCandidates.length === 0) {
      return;
    }

    spin(nextCandidates);
  }

  function addPlayer() {
    if (hasStarted) return;
    setPlayers((previous) => {
      const nextId = Math.max(0, ...previous.map((player) => player.id)) + 1;
      return [...previous, { id: nextId, name: `Jugador ${nextId}` }];
    });
  }

  function removePlayer(id) {
    if (hasStarted) return;
    setPlayers((previous) =>
      previous.length > 1
        ? previous.filter((player) => player.id !== id)
        : previous
    );
  }

  function openModal() {
    resetSpin();
    setIsOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-label="Abrir ruleta"
        className="fixed right-4 top-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-2xl shadow-lg ring-2 ring-white transition hover:scale-105 hover:bg-amber-300"
      >
        🎡
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4"
          onClick={closeModal}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-roulette-title"
            className="max-h-[90dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="flex items-center justify-between gap-3">
              <h2
                id="home-roulette-title"
                className="text-2xl font-black text-slate-900"
              >
                Ruleta
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={spinning}
                aria-label="Cerrar ruleta"
                className="rounded-lg bg-slate-200 px-3 py-1 text-xl font-bold text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ×
              </button>
            </header>

            <section className="space-y-2">
              <h3 className="font-bold text-slate-800">Jugadores</h3>
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                {players.map((player) => (
                  <div key={player.id} className="flex items-center gap-2">
                    <input
                      value={player.name}
                      onChange={(event) =>
                        setPlayers((previous) =>
                          previous.map((item) =>
                            item.id === player.id
                              ? { ...item, name: event.target.value }
                              : item
                          )
                        )
                      }
                      disabled={hasStarted}
                      aria-label={`Nombre del jugador ${player.id}`}
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-900 disabled:bg-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => removePlayer(player.id)}
                      disabled={hasStarted || players.length <= 1}
                      aria-label={`Quitar ${player.name}`}
                      className="rounded-lg bg-rose-100 px-3 py-2 font-bold text-rose-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addPlayer}
                disabled={hasStarted}
                className="w-full rounded-lg bg-blue-600 px-3 py-2 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                + Añadir jugador
              </button>
            </section>

            <label className="flex items-center gap-3 rounded-xl border bg-amber-50 p-3 font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={discardSelected}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setDiscardSelected(checked);
                  if (!checked) {
                    setDiscardedIds([]);
                  }
                }}
                disabled={spinning}
                className="h-5 w-5 accent-amber-600"
              />
              <span>Descartar al jugador que salga para la siguiente tirada</span>
            </label>

            {hasStarted && wheelCandidates.length > 0 && (
              <div className="space-y-3 text-center">
                <div className="relative mx-auto flex h-56 w-56 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 z-10 text-3xl text-slate-900"
                  >
                    ▼
                  </span>
                  <div
                    role="img"
                    aria-label="Ruleta giratoria"
                    className="h-full w-full rounded-full border-4 border-slate-900 shadow-lg"
                    style={{
                      background: `conic-gradient(${gradientStops})`,
                      transform: `rotate(${spinDeg}deg)`,
                      transition: spinning
                        ? "transform 2.6s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
                        : "none",
                    }}
                  />
                </div>
                <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
                  {candidatesToShow.map((player, index) => (
                    <span
                      key={player.id}
                      className="rounded-full px-3 py-1 text-white"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    >
                      {player.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {spinning && (
              <p className="text-center text-lg font-black text-slate-800" role="status">
                Girando…
              </p>
            )}
            {winner && !spinning && (
              <p
                className="rounded-xl bg-green-100 p-4 text-center text-xl font-black text-green-900"
                role="status"
              >
                Le ha tocado a {winner.name}
              </p>
            )}
            {noMoreCandidates && (
              <p className="rounded-lg bg-amber-100 p-3 text-center font-semibold text-amber-950">
                Ya han salido todos los jugadores. Desactiva el descarte para
                volver a incluirlos.
              </p>
            )}

            {!hasStarted ? (
              <button
                type="button"
                onClick={startRoulette}
                disabled={
                  players.length === 0 ||
                  players.some((player) => !player.name.trim())
                }
                className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-black text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                Iniciar ruleta
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={spinAgain}
                  disabled={spinning || nextCandidates.length === 0}
                  className="rounded-xl bg-amber-500 px-3 py-3 font-black text-slate-950 hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Volver a girar
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={spinning}
                  className="rounded-xl bg-slate-800 px-3 py-3 font-bold text-white hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  Finalizar
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
