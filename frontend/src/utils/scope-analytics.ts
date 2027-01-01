import type {
  AnalyticsOverview,
  ConnectedProfile,
  DailyActivityPoint,
  PlatformId,
  TopicStat,
} from '@bakacodes/shared';

export function buildScopedAnalytics(
  profiles: ConnectedProfile[],
  baseAnalytics: AnalyticsOverview | null,
  platformMode: 'all' | PlatformId
): AnalyticsOverview | null {
  if (!baseAnalytics) return null;
  if (platformMode === 'all') return baseAnalytics;

  const scopedProfiles = profiles.filter((p) => p.platformId === platformMode);
  if (scopedProfiles.length === 0) {
    return {
      connectedCount: 0,
      totalSolved: null,
      platformsWithSolvedCount: 0,
      highestRating: null,
      difficultyBreakdown: { easy: 0, medium: 0, hard: 0, hasData: false },
      platformComparison: [],
      topicDistribution: [],
      activityTimeline: [],
      ratingSeries: [],
      notes: [`No ${platformMode} profile connected yet.`],
    };
  }

  let totalSolvedSum = 0;
  let platformsWithSolvedCount = 0;
  let highestRating: AnalyticsOverview['highestRating'] = null;
  let easy = 0;
  let medium = 0;
  let hard = 0;
  let hasDifficultyData = false;

  const topicMap = new Map<string, number>();
  const dayMap = new Map<string, { submissions: number; accepted: number }>();

  for (const profile of scopedProfiles) {
    const stats = profile.statistics;
    if (stats) {
      if (stats.solvedCount !== null) {
        totalSolvedSum += stats.solvedCount;
        platformsWithSolvedCount += 1;
      }
      if (stats.rating !== null) {
        if (!highestRating || stats.rating > highestRating.rating) {
          highestRating = {
            platformId: profile.platformId,
            rating: stats.rating,
            rankLabel: stats.rankLabel,
          };
        }
      }
      if (
        stats.easySolved !== null &&
        stats.mediumSolved !== null &&
        stats.hardSolved !== null
      ) {
        easy += stats.easySolved;
        medium += stats.mediumSolved;
        hard += stats.hardSolved;
        hasDifficultyData = true;
      }
    }

    const seenTopicProblems = new Set<string>();
    for (const act of profile.recentActivity) {
      const date = act.submittedAt.slice(0, 10);
      const dayEntry = dayMap.get(date) ?? { submissions: 0, accepted: 0 };
      dayEntry.submissions += 1;
      const isOk =
        act.verdict.toUpperCase() === 'OK' || act.verdict.toUpperCase() === 'AC';
      if (isOk) dayEntry.accepted += 1;
      dayMap.set(date, dayEntry);

      if (isOk && act.topics.length > 0) {
        const key = `${profile.platformId}:${act.problemId ?? act.problemTitle}`;
        if (!seenTopicProblems.has(key)) {
          seenTopicProblems.add(key);
          for (const topic of act.topics) {
            topicMap.set(topic, (topicMap.get(topic) ?? 0) + 1);
          }
        }
      }
    }
  }

  const topicDistribution: TopicStat[] = Array.from(topicMap.entries())
    .map(([topic, solvedCount]) => ({
      topic,
      solvedCount,
      platforms: [platformMode],
    }))
    .sort((a, b) => b.solvedCount - a.solvedCount)
    .slice(0, 14);

  const activityTimeline: DailyActivityPoint[] = Array.from(dayMap.entries())
    .map(([date, counts]) => ({ date, ...counts }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    connectedCount: scopedProfiles.length,
    totalSolved: platformsWithSolvedCount > 0 ? totalSolvedSum : null,
    platformsWithSolvedCount,
    highestRating,
    difficultyBreakdown: { easy, medium, hard, hasData: hasDifficultyData },
    platformComparison: baseAnalytics.platformComparison.filter(
      (c) => c.platformId === platformMode
    ),
    topicDistribution,
    activityTimeline,
    ratingSeries: baseAnalytics.ratingSeries.filter(
      (s) => s.platformId === platformMode
    ),
    notes: baseAnalytics.notes,
  };
}
