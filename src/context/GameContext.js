import React, {createContext, useContext, useEffect, useState} from 'react';
import data from '../data/questions.json';
import {DEFAULT_PROGRESS} from '../storage/defaultProgress';
import {loadProgress, saveProgress} from '../storage/storage';

const GameContext = createContext(null);

export function GameProvider({children}) {
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress(DEFAULT_PROGRESS).then(p => { setProgress(p); setLoading(false); });
  }, []);

  const update = updater => {
    setProgress(prev => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  };

  const isUnlocked = id => progress.unlockedLevels.includes(id);
  const completedCount = id => (progress.completedQuestions[String(id)] || []).length;

  const unlockLevel = level => {
    if (isUnlocked(level.id)) return true;
    if (progress.coins < level.unlockCost) return false;
    update(p => ({
      ...p,
      coins: p.coins - level.unlockCost,
      unlockedLevels: [...p.unlockedLevels, level.id]
    }));
    return true;
  };

  const completeQuestion = (levelId, questionId, reward) => {
    const key = String(levelId);
    const done = progress.completedQuestions[key] || [];
    if (done.includes(questionId)) return {rewarded:false, interstitial:false};

    const count = progress.completedQuizCount + 1;
    update(p => ({
      ...p,
      coins: p.coins + reward,
      completedQuizCount: count,
      completedQuestions: {...p.completedQuestions, [key]: [...done, questionId]}
    }));
    return {rewarded:true, interstitial: count % 10 === 0};
  };

  const addCoins = amount => update(p => ({...p, coins:p.coins + amount}));

  return <GameContext.Provider value={{
    levels:data.levels, progress, loading, isUnlocked, completedCount,
    unlockLevel, completeQuestion, addCoins
  }}>{children}</GameContext.Provider>;
}
export const useGame = () => useContext(GameContext);