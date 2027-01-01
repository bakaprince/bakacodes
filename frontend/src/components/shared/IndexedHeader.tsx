import type { ReactNode } from 'react';

interface IndexedHeaderProps {
  index: string;
  title: string;
  rightMeta?: ReactNode;
}

export function IndexedHeader({ index, title, rightMeta }: IndexedHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 shrink-0">
        <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#75777E]">
          {index} /
        </span>
        <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#141517]">
          {title}
        </h2>
      </div>
      <div className="h-px flex-1 bg-[#DDD7CB]" aria-hidden="true" />
      {rightMeta && <div className="shrink-0">{rightMeta}</div>}
    </div>
  );
}
