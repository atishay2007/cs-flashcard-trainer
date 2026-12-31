export type Topic = "OS" | "DBMS" | "CN" | "DSA";
export type Rating = "again" | "hard" | "good" | "easy";

export interface Flashcard {
  id: string;
  topic: Topic;
  front: string;
  back: string;
  ease: number;
  intervalDays: number;
  reps: number;
  nextReviewIso: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const QUALITY_MAP: Record<Rating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

export function reviewCard(
  card: Flashcard,
  rating: Rating,
  now: Date = new Date()
): Flashcard {
  const q = QUALITY_MAP[rating];
  let { ease, intervalDays, reps } = card;

  if (q < 3) {
    reps = 0;
    intervalDays = 1;
  } else {
    if (reps === 0) intervalDays = 1;
    else if (reps === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * ease);
    reps += 1;
  }

  ease = Math.max(1.3, Number((ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));
  const nextReviewIso = new Date(now.getTime() + intervalDays * DAY_MS).toISOString();

  return { ...card, ease, intervalDays, reps, nextReviewIso };
}

export function getDueCards(
  cards: Flashcard[],
  topic?: Topic,
  now: Date = new Date()
): Flashcard[] {
  const nowMs = now.getTime();
  return cards.filter((card) => {
    if (topic && card.topic !== topic) return false;
    return new Date(card.nextReviewIso).getTime() <= nowMs;
  });
}
