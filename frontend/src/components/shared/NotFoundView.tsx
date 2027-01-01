import { ArrowLeft } from 'lucide-react';
import { BakaLogo } from '../icons/BakaLogo.js';
import { AmbientBackground } from './AmbientBackground.js';

interface NotFoundViewProps {
  onGoHome: () => void;
}

export function NotFoundView({ onGoHome }: NotFoundViewProps) {
  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-dot-matrix animate-drift-grid flex items-center justify-center p-4 sm:p-6">
      <AmbientBackground />

      <div className="relative z-10 w-full max-w-[480px] rounded-[24px] border border-[#DDD7CB] bg-[#FAF8F3] p-7 sm:p-9 shadow-xl text-center space-y-5">
        <div className="flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#141517]">
            <BakaLogo size={28} />
          </div>
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-full bg-[#F3D96B] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#141517]">
            ERROR 404
          </span>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-[#141517]">
            Page not found
          </h1>
          <p className="text-[13px] leading-[20px] text-[#5C5E63]">
            The page you requested does not exist or may have moved. Let’s take you
            back to your BakaCodes hub.
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex h-[40px] items-center gap-2 rounded-full bg-[#141517] px-6 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to BakaCodes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
