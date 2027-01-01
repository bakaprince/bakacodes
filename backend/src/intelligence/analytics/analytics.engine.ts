import type {
  AnalyticsOverview,
  ConnectedProfile,
  DailyActivityPoint,
  PlatformId,
  TopicStat,
} from '@bakacodes/shared';

export function buildAnalyticsOverview(profiles: ConnectedProfile[]): AnalyticsOverview {
  if (profiles.length === 0) {
    return {
      connectedCount: 0,
      totalSolved: null,
      platformsWithSolvedCount: 0,
      highestRating: null,
      difficultyBreakdown: {
        easy: 0,
        medium: 0,
        hard: 0,
        hasData: false,
      },
      platformComparison: [],
      topicDistribution: [],
      activityTimeline: [],
      ratingSeries: [],
      notes: ['Connect at least one coding profile to view live analytics.'],
    };
  }

  let totalSolvedSum = 0;
  let platformsWithSolvedCount = 0;
  let highestRating: AnalyticsOverview['highestRating'] = null;
  let easy = 0;
  let medium = 0;
  let hard = 0;
  let hasDifficultyData = false;

  const topicMap = new Map<string, { count: number; platforms: Set<PlatformId> }>();
  const dayMap = new Map<string, { submissions: number; accepted: number }>();
  const ratingSeries: AnalyticsOverview['ratingSeries'] = [];
  const notes: string[] = [];

  for (const profile of profiles) {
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

    if (profile.ratingHistory.length > 0) {
      ratingSeries.push({
        platformId: profile.platformId,
        username: profile.username,
        points: profile.ratingHistory.map((pt) => ({
          date: pt.timestamp.slice(0, 10),
          rating: pt.rating,
          contestName: pt.contestName,
        })),
      });
    } else if (profile.platformId === 'leetcode' || profile.platformId === 'atcoder') {
      notes.push(
        `${profile.platformId} (${profile.username}): historical contest rating series is not exposed by the public API.`
      );
    }

    const seenTopicProblems = new Set<string>();
    for (const act of profile.recentActivity) {
      const date = act.submittedAt.slice(0, 10);
      const dayEntry = dayMap.get(date) ?? { submissions: 0, accepted: 0 };
      dayEntry.submissions += 1;
      const isOk = act.verdict.toUpperCase() === 'OK' || act.verdict.toUpperCase() === 'AC';
      if (isOk) {
        dayEntry.accepted += 1;
      }
      dayMap.set(date, dayEntry);

      if (isOk && act.topics.length > 0) {
        const problemKey = `${profile.platformId}:${act.problemId ?? act.problemTitle}`;
        if (!seenTopicProblems.has(problemKey)) {
          seenTopicProblems.add(problemKey);
          for (const topic of act.topics) {
            const existing = topicMap.get(topic) ?? {
              count: 0,
              platforms: new Set<PlatformId>(),
            };
            existing.count += 1;
            existing.platforms.add(profile.platformId);
            topicMap.set(topic, existing);
          }
        }
      }
    }
  }

  const topicDistribution: TopicStat[] = Array.from(topicMap.entries())
    .map(([topic, info]) => ({
      topic,
      solvedCount: info.count,
      platforms: Array.from(info.platforms),
    }))
    .sort((a, b) => b.solvedCount - a.solvedCount)
    .slice(0, 14);

  const activityTimeline: DailyActivityPoint[] = Array.from(dayMap.entries())
    .map(([date, counts]) => ({
      date,
      submissions: counts.submissions,
      accepted: counts.accepted,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const platformComparison = profiles
    .map((p) => ({
      platformId: p.platformId,
      username: p.username,
      solvedCount: p.statistics?.solvedCount ?? null,
      rating: p.statistics?.rating ?? null,
      maxRating: p.statistics?.maxRating ?? null,
      contestCount: p.statistics?.contestCount ?? null,
      freshness: p.statistics?.freshness ?? 'unavailable',
    }))
    .sort((a, b) => {
      const solvedDiff = (b.solvedCount ?? -1) - (a.solvedCount ?? -1);
      if (solvedDiff !== 0) return solvedDiff;
      const ratingDiff = (b.rating ?? -1) - (a.rating ?? -1);
      if (ratingDiff !== 0) return ratingDiff;
      const maxDiff = (b.maxRating ?? -1) - (a.maxRating ?? -1);
      if (maxDiff !== 0) return maxDiff;
      return (b.contestCount ?? -1) - (a.contestCount ?? -1);
    });

  if (topicDistribution.length === 0) {
    notes.push(
      'Topic breakdown is populated from platforms that expose problem tags in recent submissions (e.g., Codeforces).'
    );
  }

  return {
    connectedCount: profiles.length,
    totalSolved: platformsWithSolvedCount > 0 ? totalSolvedSum : null,
    platformsWithSolvedCount,
    highestRating,
    difficultyBreakdown: {
      easy,
      medium,
      hard,
      hasData: hasDifficultyData,
    },
    platformComparison,
    topicDistribution,
    activityTimeline,
    ratingSeries,
    notes,
  };
}
