import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { DEFAULT_PROGRESS } from '@/storage/defaultProgress';
import { loadProgress, saveProgress } from '@/storage/storage';
import { QUIZ_DATA, type QuizLevel, type QuizQuestion } from '@/data/questions';

type CompletedQuestionsMap = Record<string, number[]>;

type GameContextValue = {
    levels: QuizLevel[];
    progress: typeof DEFAULT_PROGRESS;
    loading: boolean;
    isUnlocked: (id: number) => boolean;
    completedCount: (id: number) => number;
    unlockLevel: (level: QuizLevel) => boolean;
    completeQuestion: (levelId: number, questionId: number, reward: number) => {
        rewarded: boolean;
        interstitial: boolean;
    };
    addCoins: (amount: number) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
    const [progress, setProgress] = useState(DEFAULT_PROGRESS);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProgress(DEFAULT_PROGRESS).then((savedProgress) => {
            setProgress(savedProgress);
            setLoading(false);
        });
    }, []);

    const update = (updater: (prev: typeof DEFAULT_PROGRESS) => typeof DEFAULT_PROGRESS) => {
        setProgress((prev) => {
            const next = updater(prev);
            saveProgress(next);
            return next;
        });
    };

    const isUnlocked = (id: number) => progress.unlockedLevels.includes(id);
    const completedCount = (id: number) => (progress.completedQuestions[String(id)] || []).length;

    const unlockLevel = (level: QuizLevel) => {
        if (isUnlocked(level.id)) return true;
        if (progress.coins < level.unlockCost) return false;

        update((prev) => ({
            ...prev,
            coins: prev.coins - level.unlockCost,
            unlockedLevels: [...prev.unlockedLevels, level.id],
        }));

        return true;
    };

    const completeQuestion = (levelId: number, questionId: number, reward: number) => {
        const key = String(levelId);
        const done = progress.completedQuestions[key] || [];

        if (done.includes(questionId)) {
            return { rewarded: false, interstitial: false };
        }

        const count = progress.completedQuizCount + 1;

        update((prev) => ({
            ...prev,
            coins: prev.coins + reward,
            completedQuizCount: count,
            completedQuestions: {
                ...prev.completedQuestions,
                [key]: [...done, questionId],
            } as CompletedQuestionsMap,
        }));

        return { rewarded: true, interstitial: count % 10 === 0 };
    };

    const addCoins = (amount: number) => {
        update((prev) => ({ ...prev, coins: prev.coins + amount }));
    };

    const value = useMemo<GameContextValue>(
        () => ({
            levels: QUIZ_DATA.levels,
            progress,
            loading,
            isUnlocked,
            completedCount,
            unlockLevel,
            completeQuestion,
            addCoins,
        }),
        [progress, loading],
    );

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
    const context = useContext(GameContext);

    if (!context) {
        throw new Error('useGame must be used inside a GameProvider');
    }

    return context;
}
