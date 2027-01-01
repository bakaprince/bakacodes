import { z } from 'zod';
import { PlatformIdSchema } from './profile.schema.js';

export const ExtensionSolvedProblemSchema = z.object({
  externalId: z.string().trim().max(64).optional(),
  title: z.string().trim().max(200).optional(),
  slug: z.string().trim().max(200).optional(),
});

export const ExtensionSyncSchema = z.object({
  platformId: PlatformIdSchema,
  username: z.string().trim().min(1).max(64).optional(),
  rating: z.number().int().min(0).max(10000).nullable().optional(),
  maxRating: z.number().int().min(0).max(10000).nullable().optional(),
  rankLabel: z.string().trim().max(64).nullable().optional(),
  solvedCount: z.number().int().min(0).max(100000).nullable().optional(),
  solvedProblems: z.array(ExtensionSolvedProblemSchema).max(5000).default([]),
});

export type ExtensionSyncInput = z.infer<typeof ExtensionSyncSchema>;
