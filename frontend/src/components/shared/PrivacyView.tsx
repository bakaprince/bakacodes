import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BakaLogo } from '../icons/BakaLogo.js';
import { AmbientBackground } from './AmbientBackground.js';

interface PrivacyViewProps {
  onGoHome: () => void;
}

export function PrivacyView({ onGoHome }: PrivacyViewProps) {
  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-dot-matrix animate-drift-grid flex items-center justify-center p-4 sm:p-6">
      <AmbientBackground />

      <div className="relative z-10 w-full max-w-[680px] rounded-[24px] border border-[#DDD7CB] bg-[#FAF8F3] p-7 sm:p-9 shadow-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#141517]">
              <BakaLogo size={24} />
            </div>
            <div>
              <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#141517]">
                BakaCodes Privacy Policy
              </h1>
              <p className="font-mono text-[11px] text-[#5C5E63]">
                BakaCodes Web App &amp; BakaCodes Sync Extension
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#AFC072]/45 px-3 py-1 font-mono text-[11px] font-medium text-[#141517]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero Tracking
          </span>
        </div>

        <div className="space-y-3 text-[13px] leading-[20px] text-[#4E5056]">
          <p>
            <strong className="text-[#141517]">1. What we collect:</strong> When you sign
            in with Google, we store your name, email address, Google account ID, and
            your chosen BakaCodes username. When you connect coding platforms or use the
            BakaCodes Sync browser extension, we store only your public handle, solved
            problem counts, ratings, and completed problem identifiers.
          </p>
          <p>
            <strong className="text-[#141517]">2. What we never collect:</strong>{' '}
            BakaCodes never requests, reads, or stores your passwords or session cookies
            for LeetCode, Codeforces, AtCoder, CodeChef, GeeksforGeeks, or HackerRank.
            The extension only reads the active supported page when you explicitly click{' '}
            <em>Sync Current Page</em>.
          </p>
          <p>
            <strong className="text-[#141517]">3. Data deletion:</strong> You can
            disconnect any platform at any time or permanently delete your entire account
            and all synced data from <strong>Settings → Account</strong>.
          </p>
          <p>
            <strong className="text-[#141517]">4. Third-party sharing:</strong> Your
            data is never sold, shared with advertisers, or used for profiling.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex h-[38px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[12px] font-medium text-[#FAF8F3] hover:bg-[#242629] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to BakaCodes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
