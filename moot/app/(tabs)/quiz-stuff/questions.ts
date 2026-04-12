export type Question = {
    id: number;
    text: string;
    trait: "openness" | "conscientiousness" | "extraversion" | "agreeableness" | "neuroticism";
    direction: "positive" | "negative";
};


export const questions: Question[] = [
    {
        id: 1,
        text: "I enjoy exploring new ideas, even if they challenge my current beliefs.",
        trait: "openness",
        direction: "positive",
    },
    {
        id: 2,
        text: "I often seek out creative hobbies or activities that inspire me.",
        trait: "openness",
        direction: "positive",
    },
    {
        id: 3,
        text: "I prefer sticking to routines rather than trying something unfamiliar.",
        trait: "openness",
        direction: "negative",
    },
    {
        id: 4,
        text: "I avoid abstract or unconventional topics and focus on practical matters.",
        trait: "openness",
        direction: "negative",
    },
    {
        id: 5,
        text: "I like to plan ahead and stick to schedules.",
        trait: "conscientiousness",
        direction: "positive",
    },
    {
        id: 6,
        text: "I make detailed lists to stay organized and accomplish tasks.",
        trait: "conscientiousness",
        direction: "positive",
    },
    {
        id: 7,
        text: "I often leave tasks unfinished or procrastinate on deadlines.",
        trait: "conscientiousness",
        direction: "negative",
    },
    {
        id: 8,
        text: "I prefer going with the flow rather than following strict plans.",
        trait: "conscientiousness",
        direction: "negative",
    },
    {
        id: 9,
        text: "I feel energized when I’m surrounded by people and engaging in conversations.",
        trait: "extraversion",
        direction: "positive",
    },
    {
        id: 10,
        text: "I enjoy being the center of attention in social settings.",trait: "extraversion",
        direction: "positive",
    },
    {
        id: 11,
        text: "I prefer spending time alone or in small, quiet groups.",
        trait: "extraversion",
        direction: "negative",
    },
    {
        id: 12,
        text: "I find large social gatherings draining rather than energizing.",
        trait: "extraversion",
        direction: "negative",
    },
    {
        id: 13,
        text: "I often go out of my way to help others, even when it’s inconvenient.",
        trait: "agreeableness",
        direction: "positive",
    },
    {
        id: 14,
        text: "I try to avoid conflicts and maintain harmony in relationships.",
        trait: "agreeableness",
        direction: "positive",
    },
    {
        id: 15,
        text: "I find it hard to trust others and often question their motives.",
        trait: "agreeableness",
        direction: "negative",
    },
    {
        id: 16,
        text: "I prefer focusing on my own goals rather than worrying about others' needs.",
        trait: "agreeableness",
        direction: "negative",
    },
    {
        id: 17,
        text: "I often feel anxious or worry about things that might go wrong.",
        trait: "neuroticism",
        direction: "positive",
    },
    {
        id: 18,
        text: "Minor setbacks can easily affect my mood for the rest of the day.",
        trait: "neuroticism",
        direction: "positive",
    },
    {
        id: 19,
        text: "I stay calm and collected, even during stressful situations.",
        trait: "neuroticism",
        direction: "negative",
    },
    {
        id: 20,
        text: "I rarely dwell on negative experiences or let them bother me for long.",
        trait: "neuroticism",
        direction: "negative",
    },
];