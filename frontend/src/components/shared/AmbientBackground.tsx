const FLOATING_TOKENS = [
  // Top perimeter
  { text: '{ O(log n) }', pos: 'top-[4%] left-[3%]', anim: 'animate-float-slow', delay: '0s' },
  { text: 'dsu.union(u, v)', pos: 'top-[5%] left-[44%]', anim: 'animate-float-reverse', delay: '-2s' },
  { text: 'segTree.query(l, r)', pos: 'top-[4%] left-[63%]', anim: 'animate-float-drift', delay: '-4s' },
  { text: 'O(V + E)', pos: 'top-[5%] right-[3%]', anim: 'animate-float-reverse', delay: '-1s' },
  { text: 'while (lo < hi)', pos: 'top-[10%] left-[33%]', anim: 'animate-float-drift', delay: '-3.2s' },
  { text: 'memo[i][j]', pos: 'top-[10%] right-[31%]', anim: 'animate-float-slow', delay: '-5.5s' },

  // Left column
  { text: 'dp[i][w]', pos: 'top-[30%] left-[2.5%]', anim: 'animate-float-reverse', delay: '-5s' },
  { text: 'topoSort(adj)', pos: 'top-[58%] left-[2.5%]', anim: 'animate-float-slow', delay: '-2.5s' },
  { text: 'mask | (1 << i)', pos: 'bottom-[26%] left-[3%]', anim: 'animate-float-drift', delay: '-6.5s' },
  { text: 'lca(u, v)', pos: 'bottom-[4%] left-[3%]', anim: 'animate-float-reverse', delay: '-4.5s' },

  // Right column
  { text: 'heap.pop()', pos: 'top-[30%] right-[2.5%]', anim: 'animate-float-slow', delay: '-3s' },
  { text: 'trie.insert(word)', pos: 'top-[58%] right-[2.5%]', anim: 'animate-float-reverse', delay: '-6s' },
  { text: 'dijkstra(src)', pos: 'bottom-[26%] right-[3%]', anim: 'animate-float-drift', delay: '-1.8s' },
  { text: '</> DP · BFS', pos: 'bottom-[4%] right-[3%]', anim: 'animate-float-slow', delay: '-3.5s' },

  // Bottom perimeter
  { text: 'kmp.prefix(s)', pos: 'bottom-[9%] left-[19%]', anim: 'animate-float-reverse', delay: '-4.2s' },
  { text: 'prefix[r] - prefix[l]', pos: 'bottom-[3%] left-[31%]', anim: 'animate-float-slow', delay: '-1.5s' },
  { text: 'AC · 0ms', pos: 'bottom-[5%] left-[51%]', anim: 'animate-float-drift', delay: '-7s' },
  { text: 'mod = 1e9 + 7', pos: 'bottom-[10%] right-[32%]', anim: 'animate-float-slow', delay: '-2.8s' },
];

export function AmbientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Non-overlapping Soft Corner Glows */}
      <div className="animate-float-slow absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#F5BCE0]/55 blur-2xl" />
      <div className="animate-float-reverse absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#B9CBEF]/55 blur-2xl" />
      <div className="animate-float-reverse absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#AFC072]/50 blur-2xl" />
      <div className="animate-float-slow absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#F3D96B]/60 blur-2xl" />

      {/* 1. Binary Tree — Top-Left */}
      <svg
        viewBox="0 0 100 80"
        className="animate-float-slow absolute top-[15%] left-[3%] w-24 h-20 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <line x1="50" y1="14" x2="26" y2="40" />
        <line x1="50" y1="14" x2="74" y2="40" />
        <line x1="26" y1="40" x2="14" y2="66" />
        <line x1="26" y1="40" x2="38" y2="66" />
        <circle cx="50" cy="14" r="6" fill="#F4F1EA" />
        <circle cx="26" cy="40" r="6" fill="#F4F1EA" />
        <circle cx="74" cy="40" r="6" fill="#F4F1EA" />
        <circle cx="14" cy="66" r="5" fill="#F4F1EA" />
        <circle cx="38" cy="66" r="5" fill="#F4F1EA" />
      </svg>

      {/* 2. Binary Search Mid-Pointer — Top-Center-Left */}
      <svg
        viewBox="0 0 120 44"
        style={{ animationDelay: '-2.5s' }}
        className="animate-float-drift hidden md:block absolute top-[4%] left-[21%] w-24 h-9 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="4" y="18" width="20" height="18" rx="3" />
        <rect x="27" y="18" width="20" height="18" rx="3" />
        <rect x="50" y="18" width="20" height="18" rx="3" fill="#B9CBEF" fillOpacity="0.55" />
        <rect x="73" y="18" width="20" height="18" rx="3" />
        <rect x="96" y="18" width="20" height="18" rx="3" />
        <path d="M60 4 L60 14 M56 10 L60 14 L64 10" />
      </svg>

      {/* 3. Weighted Graph — Top-Right */}
      <svg
        viewBox="0 0 110 70"
        style={{ animationDelay: '-1.5s' }}
        className="animate-float-reverse absolute top-[15%] right-[3%] w-28 h-16 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <line x1="18" y1="35" x2="52" y2="16" />
        <line x1="18" y1="35" x2="52" y2="54" />
        <line x1="52" y1="16" x2="90" y2="35" />
        <line x1="52" y1="54" x2="90" y2="35" />
        <line x1="52" y1="16" x2="52" y2="54" strokeDasharray="3 3" />
        <circle cx="18" cy="35" r="6" fill="#F4F1EA" />
        <circle cx="52" cy="16" r="6" fill="#F4F1EA" />
        <circle cx="52" cy="54" r="6" fill="#F4F1EA" />
        <circle cx="90" cy="35" r="6" fill="#F4F1EA" />
      </svg>

      {/* 4. Linked List — Mid-Left */}
      <svg
        viewBox="0 0 130 34"
        style={{ animationDelay: '-4s' }}
        className="animate-float-drift hidden md:block absolute top-[43%] left-[2.5%] w-28 h-8 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="4" y="7" width="24" height="20" rx="4" />
        <path d="M28 17 L44 17 M40 13 L44 17 L40 21" />
        <rect x="46" y="7" width="24" height="20" rx="4" fill="#AFC072" fillOpacity="0.45" />
        <path d="M70 17 L86 17 M82 13 L86 17 L82 21" />
        <rect x="88" y="7" width="24" height="20" rx="4" />
      </svg>

      {/* 5. Directed Acyclic Graph (DAG) — Mid-Right */}
      <svg
        viewBox="0 0 110 64"
        style={{ animationDelay: '-3s' }}
        className="animate-float-slow hidden md:block absolute top-[43%] right-[2.5%] w-26 h-14 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M22 32 L50 14 M22 32 L50 50 M56 14 L88 32 M56 50 L88 32" />
        <circle cx="16" cy="32" r="6" fill="#F4F1EA" />
        <circle cx="53" cy="14" r="6" fill="#F3D96B" fillOpacity="0.55" />
        <circle cx="53" cy="50" r="6" fill="#F4F1EA" />
        <circle cx="92" cy="32" r="6" fill="#F4F1EA" />
      </svg>

      {/* 6. Sliding Window Array — Bottom-Left */}
      <svg
        viewBox="0 0 140 36"
        style={{ animationDelay: '-2s' }}
        className="animate-float-slow absolute bottom-[13%] left-[3%] w-30 h-8 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="4" y="8" width="24" height="20" rx="4" />
        <rect x="31" y="8" width="24" height="20" rx="4" fill="#F5BCE0" fillOpacity="0.5" />
        <rect x="58" y="8" width="24" height="20" rx="4" fill="#F5BCE0" fillOpacity="0.5" />
        <rect x="85" y="8" width="24" height="20" rx="4" fill="#F5BCE0" fillOpacity="0.5" />
        <rect x="112" y="8" width="24" height="20" rx="4" />
      </svg>

      {/* 7. Stack / Queue — Bottom-Right */}
      <svg
        viewBox="0 0 90 60"
        style={{ animationDelay: '-5s' }}
        className="animate-float-reverse absolute bottom-[13%] right-[3%] w-22 h-14 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="12" y="8" width="66" height="12" rx="4" fill="#F3D96B" fillOpacity="0.45" />
        <rect x="12" y="24" width="66" height="12" rx="4" />
        <rect x="12" y="40" width="66" height="12" rx="4" />
      </svg>

      {/* 8. DP 2D Matrix Grid — Bottom-Center-Right */}
      <svg
        viewBox="0 0 84 60"
        style={{ animationDelay: '-3.8s' }}
        className="animate-float-drift hidden md:block absolute bottom-[4%] right-[20%] w-20 h-14 text-[#141517]/18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <rect x="6" y="6" width="22" height="14" rx="2" />
        <rect x="31" y="6" width="22" height="14" rx="2" />
        <rect x="56" y="6" width="22" height="14" rx="2" />
        <rect x="6" y="23" width="22" height="14" rx="2" />
        <rect x="31" y="23" width="22" height="14" rx="2" fill="#AFC072" fillOpacity="0.45" />
        <rect x="56" y="23" width="22" height="14" rx="2" />
        <rect x="6" y="40" width="22" height="14" rx="2" />
        <rect x="31" y="40" width="22" height="14" rx="2" />
        <rect x="56" y="40" width="22" height="14" rx="2" fill="#F5BCE0" fillOpacity="0.5" />
      </svg>

      {/* Floating DSA / CP Micro-Tokens */}
      {FLOATING_TOKENS.map((item) => (
        <span
          key={item.text}
          style={{ animationDelay: item.delay }}
          className={`${item.anim} ${item.pos} hidden md:inline absolute font-mono text-[14px] lg:text-[15px] font-semibold text-[#141517]/18 select-none whitespace-nowrap`}
        >
          {item.text}
        </span>
      ))}
    </div>
  );
}
