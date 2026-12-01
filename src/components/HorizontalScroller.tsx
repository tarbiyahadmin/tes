"use client";

import { useRef, type ReactNode } from "react";

export function HorizontalScroller({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div>
      <div className="mb-4 hidden items-center justify-end gap-2 md:flex">
        <button
          type="button"
          onClick={() => ref.current?.scrollBy({ left: -320, behavior: "smooth" })}
          className="h-8 w-8 rounded-full border border-border/60 text-sm text-muted-foreground transition-colors hover:bg-muted"
          aria-label="Scroll left"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => ref.current?.scrollBy({ left: 320, behavior: "smooth" })}
          className="h-8 w-8 rounded-full border border-border/60 text-sm text-muted-foreground transition-colors hover:bg-muted"
          aria-label="Scroll right"
        >
          ›
        </button>
      </div>
      <div ref={ref} className={className}>
        {children}
      </div>
    </div>
  );
}
