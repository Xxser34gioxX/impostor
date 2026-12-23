import React from "react";
import RouletteModal from "../../AnonimusGame/ui/RouletteModal";
import HowToPlayButton from "../../../ui/HowToPlayButton";
import PrivateRoleCardPage from "../../../ui/PrivateRoleCardPage";
import { useMurderGame } from "../hooks/useMurderGame";

const MIN_PLAYERS = 6;

function GameHeader({ onBack, subtitle }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black text-slate-900">El Asesino</h1>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
      </div>
      <div className="flex gap-2">
        <HowToPlayButton gameId="murder" />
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
              {player.payments} {player.payments === 1 ? "pago" : "pagos"}
            </span>
          </span>
        </div>
      ))}
    </section>
  );
}

function DeathHistory({ deathLog, players }) {
  if (!deathLog.length) return null;

  return (
    <section className="space-y-2 rounded-2xl border bg-white/85 p-4">
      <h2 className="font-bold text-slate-800">Registro de muertes</h2>
      <ul className="space-y-1 text-sm text-slate-700">
        {deathLog.map((death, index) => {
          const player = players.find((item) => item.id === death.playerId);
          return (
            <li key={`${death.playerId}-${index}`}>
              <strong>{player?.name ?? "Jugador"}</strong>: {death.reason}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function MurderGameScreen({ onBack }) {
  const game = useMurderGame();
  const {
    players,
    phase,
    visitedPlayerIds,
    rolePlayerId,
    timeLeft,
    deathLog,
    victimId,
    accuserId,
    suspectId,
    feedback,
    winner,
    endReason,
    roulette,
    livingPlayers,
    livingVictims,
    actions,
  } = game;

  const containerClass =
    "space-y-5 rounded-2xl border border-white/50 bg-white/85 p-5 shadow-xl backdrop-blur-sm";

  if (phase === "roulette") {
    return (
      <RouletteModal
        roulette={roulette}
        onSpin={actions.spinRoulette}
        onBackToLobby={actions.returnFromRoulette}
        backLabel="Volver al resumen"
        gameId="murder"
      />
    );
  }

  if (phase === "lobby") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} />
        <p className="text-slate-700">
          Repartid los roles en privado. El asesino guiña un ojo a su víctima;
          después de contar hasta cinco, alguien registra su muerte. Tras cada
          muerte hay 45 segundos para acusar.
        </p>
        <section>
          <h2 className="mb-2 font-bold text-slate-800">
            Jugadores (mínimo {MIN_PLAYERS})
          </h2>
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
        {players.some((player) => player.points || player.payments) && (
          <Scoreboard players={players} />
        )}
        <button
          onClick={actions.dealRoles}
          disabled={players.length < MIN_PLAYERS}
          className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white shadow hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Repartir roles
        </button>
      </main>
    );
  }

  if (phase === "roleLobby") {
    const allRolesVisited = visitedPlayerIds.length === players.length;
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Revelad el rol en privado" />
        <p className="text-slate-700">
          Pasad el móvil de uno en uno. Pulsa una carta para revelar tu rol
          deslizando. Puedes volver a abrirla si quieres verlo otra vez.
        </p>
        <section className="max-h-72 overflow-auto rounded-xl border p-3">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {players.map((player) => {
              const visited = visitedPlayerIds.includes(player.id);
              return (
              <button
                key={player.id}
                onClick={() => actions.openRole(player.id)}
                aria-label={`Ver carta de ${player.name}`}
                className="flex flex-col items-center gap-1"
              >
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-xl text-xl font-bold shadow transition ${
                    visited
                      ? "scale-95 bg-green-800 text-white"
                      : "bg-green-200 text-green-950 hover:scale-105"
                  }`}
                >
                  {visited ? "✓" : "?"}
                </span>
                <span className="w-full truncate text-center text-sm font-semibold">
                  {player.name}
                </span>
              </button>
              );
            })}
          </div>
        </section>
        <button
          onClick={actions.startRound}
          disabled={!allRolesVisited}
          className="w-full rounded-xl bg-green-600 px-4 py-3 text-lg font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Empezar ronda
        </button>
        {!allRolesVisited && (
          <p className="text-center text-sm text-slate-600">
            Faltan {players.length - visitedPlayerIds.length} por abrir su carta.
          </p>
        )}
      </main>
    );
  }

  if (phase === "roleReveal") {
    const player = players.find((item) => item.id === rolePlayerId);
    return (
      <PrivateRoleCardPage
        gameId="murder"
        playerName={player?.name ?? "Jugador"}
        roleContent={
          player?.id === game.assassinId ? (
            <span className="text-3xl font-black text-rose-700">
              ERES EL ASESINO
            </span>
          ) : (
            <span className="text-3xl font-black text-green-800">
              ERES INOCENTE
            </span>
          )
        }
        revealedContent={
          player?.id === game.assassinId ? (
            <span className="text-3xl font-black">
              ERES EL ASESINO
            </span>
          ) : (
            <span className="text-3xl font-black">ERES INOCENTE</span>
          )
        }
        onBack={actions.closeRoleReveal}
      />
    );
  }

  if (phase === "playing") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Ronda en curso" />
        <p className="text-center text-slate-700">
          Cuando alguien muera, pulsa el botón y señala quién ha sido.
        </p>
        {feedback && (
          <p className="rounded-xl bg-amber-100 p-3 text-center font-semibold text-amber-950">
            {feedback}
          </p>
        )}
        <DeathHistory deathLog={deathLog} players={players} />
        <button
          onClick={actions.beginVictimSelection}
          className="w-full rounded-xl bg-rose-600 px-4 py-4 text-xl font-black text-white hover:bg-rose-700"
        >
          Ha muerto alguien
        </button>
      </main>
    );
  }

  if (phase === "victimSelection") {
    return (
      <main className={containerClass}>
        <GameHeader
          onBack={actions.cancelVictimSelection}
          subtitle="Registrar una muerte"
        />
        <p className="text-slate-700">¿Qué jugador ha muerto?</p>
        <section className="space-y-2">
          {livingVictims.map((player) => (
            <button
              key={player.id}
              onClick={() => actions.reportDeath(player.id)}
              className="w-full rounded-xl bg-rose-50 px-4 py-3 text-left font-bold text-rose-950 hover:bg-rose-100"
            >
              {player.name}
            </button>
          ))}
        </section>
        <DeathHistory deathLog={deathLog} players={players} />
      </main>
    );
  }

  if (phase === "accusation") {
    const victim = players.find((player) => player.id === victimId);
    const suspects = livingPlayers.filter(
      (player) => String(player.id) !== accuserId
    );
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Tiempo para acusar" />
        <section
          className="animate-scale-up rounded-2xl bg-rose-100 p-5 text-center"
          aria-live="polite"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-rose-800">
            Ha muerto
          </p>
          <h2 className="mt-1 text-3xl font-black text-rose-950">
            {victim?.name}
          </h2>
          <p className="mt-4 text-6xl font-black tabular-nums text-rose-700">
            0:{String(timeLeft).padStart(2, "0")}
          </p>
          <p className="text-sm text-rose-800">Acusad antes de que acabe el tiempo</p>
        </section>
        {feedback && (
          <p className="rounded-xl bg-amber-100 p-3 text-center font-semibold text-amber-950">
            {feedback}
          </p>
        )}
        <section className="space-y-3 rounded-xl bg-white/70 p-4">
          <h2 className="font-bold text-slate-800">Hacer una acusación</h2>
          <label className="block space-y-1">
            <span className="text-sm font-semibold text-slate-700">
              Quién acusa
            </span>
            <select
              value={accuserId}
              onChange={(event) => {
                const value = event.target.value;
                actions.chooseAccuser(value);
                if (value === suspectId) actions.chooseSuspect("");
              }}
              className="w-full rounded-lg bg-blue-100 px-3 py-2 font-semibold text-slate-900"
            >
              <option value="">Elige quién eres</option>
              {livingPlayers.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-semibold text-slate-700">
              A quién acusa
            </span>
            <select
              value={suspectId}
              onChange={(event) => actions.chooseSuspect(event.target.value)}
              className="w-full rounded-lg bg-blue-100 px-3 py-2 font-semibold text-slate-900"
            >
              <option value="">Elige a quién acusar</option>
              {suspects.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={actions.accuse}
            disabled={!accuserId || !suspectId}
            className="w-full rounded-xl bg-amber-500 px-4 py-3 font-bold text-slate-950 hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Confirmar acusación
          </button>
        </section>
        <DeathHistory deathLog={deathLog} players={players} />
      </main>
    );
  }

  if (phase === "finished") {
    return (
      <main className={containerClass}>
        <GameHeader onBack={onBack} subtitle="Fin de la partida" />
        <section
          className={`animate-scale-up rounded-2xl p-6 text-center ${
            winner === "assassin" ? "bg-rose-100" : "bg-green-100"
          }`}
          aria-live="polite"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-slate-700">
            {winner === "assassin" ? "Gana el asesino" : "Ganan los ciudadanos"}
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-900">{endReason}</h2>
        </section>
        <DeathHistory deathLog={deathLog} players={players} />
        <Scoreboard players={players} />
        <div className="flex flex-wrap gap-3">
          <button
            onClick={actions.openRoulette}
            className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700"
          >
            Ruleta final (paga triple)
          </button>
          <button
            onClick={actions.startNewGame}
            className="rounded-xl bg-slate-200 px-4 py-3 font-semibold text-slate-900 hover:bg-slate-300"
          >
            Nueva partida
          </button>
        </div>
      </main>
    );
  }

  return null;
}
