import type { Question, Chapter } from "./quiz-types";
import chaptersFromCsv from "./quiz-data-from-csv.json";

export type { Question, Chapter };

export const chapters: Chapter[] = chaptersFromCsv as Chapter[];
