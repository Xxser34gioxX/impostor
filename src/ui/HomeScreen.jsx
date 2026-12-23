import React from 'react';

const GAME_BUTTONS = [
  { id: 'impostor', label: 'El Impostor', style: 'bg-emerald-600 hover:bg-emerald-700' },
  { id: 'votacion',    label: 'Juego de votacion',     style: 'bg-blue-600 hover:bg-blue-700' },
  { id: 'game3',    label: 'Yo nunca nunca',     style: 'bg-amber-500 hover:bg-amber-600 text-black' },
  { id: 'game4',    label: 'Juego 4',     style: 'bg-violet-600 hover:bg-violet-700' },
];

export default function HomeScreen({ onNavigate }) {
  return (
    <div className="p-4 flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-center">Elige un juego</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {GAME_BUTTONS.map(btn => (
          <button
            key={btn.id}
            onClick={() => onNavigate(btn.id)}
            className={`p-5 rounded-2xl text-white font-bold text-lg shadow transition ${btn.style}`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}