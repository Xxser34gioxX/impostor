// src/games/impostor/logic/words.js
import { OFFENSIVE_WORDS } from './config';

const OFFENSIVE_SET = new Set(OFFENSIVE_WORDS.map(w => w.toLowerCase()));

export function getCategories(wordBank) {
  return Array.from(new Set(wordBank.map(w => w.category))).sort();
}

export function filterWordBank(wordBank, { selectedCategories, lightMode }) {
  return wordBank.filter(w => {
    if (!selectedCategories.includes(w.category)) return false;
    if (lightMode && OFFENSIVE_SET.has(w.word.toLowerCase())) return false;
    return true;
  });
}