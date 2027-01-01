import { z } from 'zod';
import type { PlatformId } from '../types/platform.js';
import type { DifficultyBand } from '../types/problem.js';

export const SheetIdSchema = z.enum([
  'blind-75',
  'neetcode-150',
  'cp-31',
  'striver-sde',
  'atcoder-dp',
  'love-babbar-450',
]);

export type SheetId = z.infer<typeof SheetIdSchema>;

export const ToggleSheetProgressSchema = z.object({
  sheetId: SheetIdSchema,
  problemKey: z.string().trim().min(1).max(120),
  completed: z.boolean(),
});

export type ToggleSheetProgressInput = z.infer<typeof ToggleSheetProgressSchema>;

export interface SheetProblem {
  key: string;
  title: string;
  platformId: PlatformId;
  externalId: string;
  difficulty: DifficultyBand;
  url: string;
}

export interface SheetTopicGroup {
  id: string;
  title: string;
  problems: SheetProblem[];
}

export interface PracticeSheetDefinition {
  id: SheetId;
  name: string;
  author: string;
  description: string;
  platforms: PlatformId[];
  topics: SheetTopicGroup[];
}

export interface SheetProblemWithStatus extends SheetProblem {
  topicId: string;
  topicTitle: string;
  completed: boolean;
  completionSource: 'auto' | 'manual' | null;
}

export interface SheetTopicWithProgress {
  id: string;
  title: string;
  totalCount: number;
  completedCount: number;
  problems: SheetProblemWithStatus[];
}

export interface PracticeSheetWithProgress {
  id: SheetId;
  name: string;
  author: string;
  description: string;
  platforms: PlatformId[];
  totalCount: number;
  completedCount: number;
  autoCompletedCount: number;
  manualCompletedCount: number;
  nextProblem: SheetProblemWithStatus | null;
  topics: SheetTopicWithProgress[];
}
