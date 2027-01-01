import { PLATFORM_REGISTRY, type PlatformId } from '@bakacodes/shared';
import { PlatformAdapterError, type PlatformAdapter } from './base/adapter.js';
import { CodeforcesAdapter } from './codeforces/codeforces.adapter.js';
import { LeetCodeAdapter } from './leetcode/leetcode.adapter.js';
import { AtCoderAdapter } from './atcoder/atcoder.adapter.js';

const adapters: Partial<Record<PlatformId, PlatformAdapter>> = {
  codeforces: new CodeforcesAdapter(),
  leetcode: new LeetCodeAdapter(),
  atcoder: new AtCoderAdapter(),
};

export function getPlatformAdapter(platformId: PlatformId): PlatformAdapter {
  const definition = PLATFORM_REGISTRY[platformId];
  const adapter = adapters[platformId];
  if (!definition.supported || !adapter) {
    throw new PlatformAdapterError(
      'UNSUPPORTED_PLATFORM',
      definition.limitationNote ?? `${definition.name} integration is currently unsupported.`,
      400
    );
  }
  return adapter;
}
