import { z } from 'zod';

export const AuthCredentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(32, 'Username must be 32 characters or fewer.')
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      'Username may only contain letters, numbers, dots, underscores, and hyphens.'
    ),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password must be 128 characters or fewer.'),
});

export type AuthCredentialsInput = z.infer<typeof AuthCredentialsSchema>;

export const DashboardSectionIdSchema = z.enum([
  'bento',
  'queue',
  'calendar',
  'timeline',
]);

export type DashboardSectionId = z.infer<typeof DashboardSectionIdSchema>;

export const FocusModeSchema = z.enum([
  'balanced',
  'weak_topic',
  'next_technique',
  'cross_platform_bridge',
]);

export type FocusMode = z.infer<typeof FocusModeSchema>;

export const UpdatePreferencesSchema = z.object({
  weeklyGoal: z.number().int().min(5).max(35).optional(),
  focusMode: FocusModeSchema.optional(),
  tableDensity: z.enum(['comfortable', 'compact']).optional(),
  sectionOrder: z.array(DashboardSectionIdSchema).min(1).max(4).optional(),
  hiddenSections: z.array(DashboardSectionIdSchema).max(4).optional(),
});

export type UpdatePreferencesInput = z.infer<typeof UpdatePreferencesSchema>;

export const GoogleExchangeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(16, 'Invalid OAuth exchange code.')
    .max(256, 'Invalid OAuth exchange code.'),
});

export type GoogleExchangeInput = z.infer<typeof GoogleExchangeSchema>;

export const CompleteProfileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required.')
    .max(50, 'First name must be 50 characters or fewer.'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required.')
    .max(50, 'Last name must be 50 characters or fewer.'),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(32, 'Username must be 32 characters or fewer.')
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      'Username may only contain letters, numbers, dots, underscores, and hyphens.'
    ),
});

export type CompleteProfileInput = z.infer<typeof CompleteProfileSchema>;

export interface AuthUser {
  id: string;
  username: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  onboardingCompleted?: boolean;
  createdAt: string;
}

export interface UserPreferences {
  weeklyGoal: number;
  focusMode: FocusMode;
  tableDensity: 'comfortable' | 'compact';
  sectionOrder: DashboardSectionId[];
  hiddenSections: DashboardSectionId[];
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  weeklyGoal: 15,
  focusMode: 'balanced',
  tableDensity: 'comfortable',
  sectionOrder: ['bento', 'queue', 'calendar', 'timeline'],
  hiddenSections: [],
};
