"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { isJotformOrigin, isJotformSubmissionEvent } from "@/lib/jotform";

const RESERVED_HEIGHT_PX = 720;

interface JotformEmbedProps {
  src: string;
  title: string;
  className?: string;
  /** Reserved height before Jotform reports its size (reduces CLS). */
  reservedHeight?: number;
  /** Parent-page redirect after a successful submission (Jotform iframe cannot break out on its own). */
  redirectPath?: string | null;
}

/**
 * Full-height Jotform iframe — listens for Jotform resize messages so the form
 * is not clipped. Redirects the parent window to the thank-you page on submit.
 */
export function JotformEmbed({
  src,
  title,
  className = "",
  reservedHeight = RESERVED_HEIGHT_PX,
  redirectPath = null,
}: JotformEmbedProps) {
  const router = useRouter();
  const reactId = useId().replace(/:/g, "");
  const iframeId = `JotFormIFrame-${reactId}`;
  const [height, setHeight] = useState<number | null>(null);
  const [frameReady, setFrameReady] = useState(false);
  const redirectedRef = useRef(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const iframe = document.getElementById(
        iframeId,
      ) as HTMLIFrameElement | null;
      if (
        !isJotformOrigin(event.origin) ||
        event.source !== iframe?.contentWindow
      ) {
        return;
      }

      if (
        redirectPath &&
        !redirectedRef.current &&
        isJotformSubmissionEvent(event.data)
      ) {
        redirectedRef.current = true;
        router.push(redirectPath);
        return;
      }

      let nextHeight: number | null = null;

      if (typeof event.data === "string") {
        const args = event.data.split(":");
        if (args[0] === "setHeight" && args[1]) {
          const parsed = Number.parseInt(args[1], 10);
          if (!Number.isNaN(parsed) && parsed > 80) nextHeight = parsed;
        }
      } else if (event.data && typeof event.data === "object") {
        const data = event.data as {
          action?: string;
          height?: number | string;
        };
        if (data.action === "setHeight" || data.height != null) {
          const parsed =
            typeof data.height === "number"
              ? data.height
              : Number.parseInt(String(data.height), 10);
          if (!Number.isNaN(parsed) && parsed > 80) nextHeight = parsed;
        }
      }

      if (nextHeight != null) {
        setHeight((prev) => (prev === nextHeight ? prev : nextHeight));
        setFrameReady(true);
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [redirectPath, router, iframeId]);

  const displayHeight = height ?? reservedHeight;

  return (
    <div className={`form-frame ${className}`} style={{ minHeight: displayHeight }}>
      {!frameReady && <p className="form-loading" role="status">Loading form…</p>}
      <iframe
        id={iframeId}
        title={title}
        src={src}
        style={{ height: displayHeight, minHeight: reservedHeight }}
        allow="geolocation; microphone; camera; fullscreen"
        onLoad={() => setFrameReady(true)}
      />
    </div>
  );
}
