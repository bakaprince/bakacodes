import { z } from 'zod';

export const PlatformIdSchema = z.enum([
  'codeforces',
  'leetcode',
  'atcoder',
  'codechef',
  'geeksforgeeks',
  'hackerrank',
]);

export const ConnectProfileSchema = z.object({
  platformId: PlatformIdSchema,
  username: z
    .string()
    .trim()
    .min(1, 'Username is required.')
    .max(64, 'Username must be 64 characters or fewer.')
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      'Username may only contain letters, numbers, dots, underscores, and hyphens.'
    ),
});

export const ProblemFilterSchema = z.object({
  search: z.string().trim().max(120).optional(),
  platform: PlatformIdSchema.optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  topic: z.string().trim().max(64).optional(),
  dataStructure: z.string().trim().max(64).optional(),
  excludeIds: z.string().trim().max(2000).optional(),
  sort: z.enum(['title', 'difficulty', 'rating_asc', 'rating_desc']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ConnectProfileInput = z.infer<typeof ConnectProfileSchema>;
export type ProblemFilterInput = z.infer<typeof ProblemFilterSchema>;
