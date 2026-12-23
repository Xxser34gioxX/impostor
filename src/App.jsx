import React, { useState } from 'react';
import { NavHost } from './navigation/NavHost';
import ImpostorScreen from './games/impostor/ui/impostorScreen';
import HomeScreen from './ui/HomeScreen';
import VotingLobby from './games/AnonimusGame/ui/VotingLobby';
import VotingScreen from './games/AnonimusGame/ui/VotingScreen';
import NeverHaveIEverScreen from './games/neverHaveIEver/ui/NeverHaveIEverScreen';
import IntensityGameScreen from './games/intensityGame/ui/IntensityGameScreen';
import MurderGameScreen from './games/murderGame/ui/MurderGameScreen';
import ChistosoScreen from './games/chistoso/ui/ChistosoScreen';
import FarthestNumberGameScreen from './games/farthestNumber/ui/FarthestNumberGameScreen';
import FlagQuizScreen from './games/flagQuiz/ui/FlagQuizScreen';
import mojitoVideo from './img/mojito.mp4';
import AppUpdatePrompt from './ui/AppUpdatePrompt';

function PlaceholderGame({ title, onBack }) {
  return (
    <div className="p-4 text-center space-y-4">
      <h2 className="text-xl font-bold">{title}</h2>
      <button onClick={onBack} className="px-4 py-2 rounded bg-slate-800 text-white">
        Volver al inicio
      </button>
    </div>
  );
}

export default function App() {
  const [stack, setStack] = useState(['home']);
  const [votingPlayers, setVotingPlayers] = useState([]);
  const [spicyMode, setSpicyMode] = useState(false);
  const currentRoute = stack[stack.length - 1];

  const navigate = (route) => setStack((prev) => [...prev, route]);
  const popBack = () => setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));

  const routes = {
    home: () => <HomeScreen onNavigate={navigate} />,
    impostor: () => <ImpostorScreen onBack={popBack} />,
    votacion: () => (
      <VotingLobby
        onBack={popBack}
        spicyMode={spicyMode}
        onSpicyModeChange={setSpicyMode}
        onStartGame={(playersList) => {
          setVotingPlayers(playersList);
          navigate('votacion_game');
        }}
      />
    ),
    votacion_game: () => (
      <VotingScreen
        initialPlayers={votingPlayers}
        spicyMode={spicyMode}
        onBackToLobby={popBack}
        onBackHome={() => setStack(['home'])}
      />
    ),
    game3: () => <NeverHaveIEverScreen onBack={popBack} />,
    game4: () => <IntensityGameScreen onBack={popBack} />,
    game5: () => <MurderGameScreen onBack={popBack} />,
    game6: () => <ChistosoScreen onBack={popBack} />,
    game7: () => <FarthestNumberGameScreen onBack={popBack} />,
    game8: () => <FlagQuizScreen onBack={popBack} />,
  };

  return (
    <div className="relative min-h-screen">
      <video
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        tabIndex="-1"
        className="fixed inset-0 z-0 h-full w-full object-cover"
      >
        <source src={mojitoVideo} type="video/mp4" />
      </video>
      <div className="pointer-events-none fixed inset-0 z-0 bg-black/30" />
      <div className="relative z-10 mx-auto min-h-screen max-w-2xl p-4">
        <NavHost route={currentRoute} routes={routes} />
      </div>
      <AppUpdatePrompt />
    </div>
  );
}