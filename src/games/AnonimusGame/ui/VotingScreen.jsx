import React from 'react';
import { useVotingGame } from '../hooks/UseVotingGame';
import VotingRound from './VotingRound';
import VotingResults from './VotingResult';
import RouletteModal from './RouletteModal';
import HowToPlayButton from '../../../ui/HowToPlayButton';

export default function VotingScreen({
  initialPlayers = [],
  spicyMode = false,
  onBackToLobby,
  onBackHome,
}) {
  const {
    players,
    phase,
    question,
    currentVoter,
    turnIndex,
    totalTurns,
    showTurnIntro,
    results,
    roulette,
    actions,
  } = useVotingGame(initialPlayers, spicyMode);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">¿Quién paga?</h1>
        <div className="flex gap-2">
          <button
            onClick={onBackToLobby}
            className="px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 text-sm font-semibold"
          >
            Jugadores
          </button>
          <HowToPlayButton gameId="votacion" />
          <button
            onClick={onBackHome}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-sm"
          >
            Inicio
          </button>
        </div>
      </div>

      {phase === 'playing' && showTurnIntro && (
        <section
          key={currentVoter?.id}
          className="animate-scale-up rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100 p-8 text-center shadow-lg"
          aria-live="polite"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
            Turno {turnIndex + 1} de {totalTurns}
          </p>
          <p className="mt-6 text-lg font-semibold text-slate-600">Pasa el móvil a</p>
          <h2 className="mt-2 break-words text-4xl font-black text-slate-900 sm:text-5xl">
            {currentVoter?.name}
          </h2>
          <button
            onClick={actions.beginTurn}
            className="mt-8 rounded-xl bg-blue-600 px-8 py-3 text-lg font-bold text-white shadow transition hover:bg-blue-700 active:scale-95"
          >
            Ya estoy listo
          </button>
        </section>
      )}

      {phase === 'playing' && !showTurnIntro && (
        <VotingRound
          question={question}
          currentVoter={currentVoter}
          turnIndex={turnIndex}
          totalTurns={totalTurns}
          players={players}
          onVote={actions.castVote}
        />
      )}

      {phase === 'results' && (
        <VotingResults
          question={question}
          results={results}
          onPlayAgain={actions.playAgain}
          onFinishToRoulette={actions.openRoulette}
          onBackToLobby={onBackToLobby}
        />
      )}

      {phase === 'roulette' && (
        <RouletteModal
          roulette={roulette}
          onSpin={actions.spinRoulette}
          onBackToLobby={onBackToLobby}
          gameId="votacion"
        />
      )}
    </div>
  );
}