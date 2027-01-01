import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { BakaLogo } from '../../components/icons/BakaLogo.js';
import { AmbientBackground } from '../../components/shared/AmbientBackground.js';
import { api } from '../../services/api.js';

interface AuthViewProps {
  initialError?: string | null;
  isExchanging?: boolean;
  onOpenPrivacy: () => void;
}

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthView({
  initialError = null,
  isExchanging = false,
  onOpenPrivacy,
}: AuthViewProps) {
  const [popupOpen, setPopupOpen] = useState(false);
  const popupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (popupTimerRef.current) {
        window.clearInterval(popupTimerRef.current);
      }
    };
  }, []);

  const handleGoogleSignIn = () => {
    const width = 480;
    const height = 620;
    const left = Math.max(0, window.screenX + (window.outerWidth - width) / 2);
    const top = Math.max(0, window.screenY + (window.outerHeight - height) / 2);

    const popup = window.open(
      api.getGoogleAuthUrl('popup'),
      'bakacodes-google-auth',
      `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=yes,status=no`
    );

    if (!popup) {
      // Fallback to full-page redirect if popup was blocked
      window.location.replace(api.getGoogleAuthUrl('page'));
      return;
    }

    setPopupOpen(true);
    popup.focus();

    if (popupTimerRef.current) {
      window.clearInterval(popupTimerRef.current);
    }
    popupTimerRef.current = window.setInterval(() => {
      if (popup.closed) {
        if (popupTimerRef.current) {
          window.clearInterval(popupTimerRef.current);
          popupTimerRef.current = null;
        }
        setPopupOpen(false);
      }
    }, 350);
  };

  const busy = popupOpen || isExchanging;

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-dot-matrix animate-drift-grid flex items-center justify-center p-4 sm:p-6">
      <AmbientBackground />

      <div className="animate-rise-up relative z-10 w-full max-w-[920px] grid grid-cols-1 md:grid-cols-12 rounded-[24px] overflow-hidden border border-[#DDD7CB] bg-[#FAF8F3] shadow-xl">
        {/* Left Obsidian Brand Panel */}
        <div className="md:col-span-5 bg-[#141517] text-[#FAF8F3] p-7 sm:p-8 flex flex-col justify-between gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <BakaLogo size={32} />
              <span className="text-[22px] font-bold tracking-tight text-[#FAF8F3]">
                bakacodes
              </span>
            </div>
            <p className="mt-2 font-mono text-[11px] text-[#F5BCE0]">
              ONE PLACE. EVERY PLATFORM.
            </p>
          </div>

          <div className="space-y-4">
            <h1 className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em]">
              Your unified DSA hub.
            </h1>
            <p className="text-[13px] leading-[20px] text-[#8C8D92]">
              Connect your Codeforces, LeetCode, and AtCoder handles once. Every time
              you sign in, your verified stats, custom dashboard layout, and practice
              queue load automatically.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-[11px]">
            <div className="rounded-[12px] bg-[#F3D96B] p-3 text-[#141517]">
              <p className="font-mono font-semibold">PATTERN FIRST</p>
              <p className="mt-0.5 text-[#141517]/80">Master core DSA</p>
            </div>
            <div className="rounded-[12px] bg-[#F5BCE0] p-3 text-[#141517]">
              <p className="font-mono font-semibold">DAILY GRIND</p>
              <p className="mt-0.5 text-[#141517]/80">One AC closer</p>
            </div>
          </div>
        </div>

        {/* Right Sign-In Panel */}
        <div className="md:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#141517]">
            Welcome to BakaCodes
          </h2>
          <p className="mt-2 text-[13px] leading-[20px] text-[#5C5E63]">
            Sign in with Google to open your coding hub, synced profiles, and
            personalized practice queue.
          </p>

          {initialError && (
            <div className="mt-5 flex items-start gap-2 rounded-[12px] border border-[#E6B8B8] bg-[#FCECEC] px-3.5 py-2.5 text-[12px] text-[#9E2B2B]">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{initialError}</span>
            </div>
          )}

          <div className="mt-7">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full rounded-full bg-[#141517] py-3.5 px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#232529] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
            >
              <GoogleMark />
              <span>
                {isExchanging
                  ? 'Signing you in…'
                  : popupOpen
                    ? 'Complete sign-in in popup…'
                    : 'Continue with Google'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[18px] text-[#75777E]">
            <span>
              No coding platform passwords needed — we only sync your public handles.
            </span>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="font-medium text-[#141517] underline underline-offset-4 hover:opacity-75 transition-opacity cursor-pointer"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
