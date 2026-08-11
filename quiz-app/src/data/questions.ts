export type QuizQuestion = {
    id: number;
    image: string;
    answer: string;
    letters: string[];
    reward: number;
};

export type QuizLevel = {
    id: number;
    name: string;
    unlockCost: number;
    questions: QuizQuestion[];
};

export const QUIZ_DATA = {
    levels: [
        {
            id: 1,
            name: 'Level 1',
            unlockCost: 0,
            questions: [
                {
                    id: 1,
                    image: 'instagram.png',
                    answer: 'INSTAGRAM',
                    letters: ['I', 'N', 'S', 'T', 'A', 'G', 'R', 'A', 'M', 'P', 'L', 'O'],
                    reward: 10,
                },
                {
                    id: 2,
                    image: 'instagram.png',
                    answer: 'INSTAGRAM',
                    letters: ['I', 'N', 'S', 'T', 'A', 'G', 'R', 'A', 'M', 'P', 'L', 'O'],
                    reward: 10,
                },
            ],
        },
        {
            id: 2,
            name: 'Level 2',
            unlockCost: 200,
            questions: [],
        },
        {
            id: 3,
            name: 'Level 3',
            unlockCost: 300,
            questions: [],
        },
    ] as QuizLevel[],
};
