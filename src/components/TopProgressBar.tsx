"use client";

import React, { useEffect, useRef, useState } from "react";

export interface TopProgressBarProps {
  /** Override height in px (default 3) */
  height?: number;
  /** Optional custom color (defaults to var(--zc-primary, #4f46e5)) */
  color?: string;
}

/**
 * Fixed top-of-viewport looping progress border shown while navigating between routes.
 */
export function TopProgressBar({ height = 3, color }: TopProgressBarProps) {
  const [active, setActive] = useState(false);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const clearTimers = () => {
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
      if (finishTimerRef.current) {
        clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
    };

    const start = () => {
      clearTimers();
      setActive(true);
      safetyTimerRef.current = setTimeout(() => {
        setActive(false);
      }, 12000);
    };

    const stop = () => {
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
      finishTimerRef.current = setTimeout(() => {
        clearTimers();
        setActive(false);
      }, 120);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const currentPath = `${window.location.pathname}${window.location.search}`;
        const nextPath = `${nextUrl.pathname}${nextUrl.search}`;
        if (currentPath === nextPath) return;
        start();
      } catch {
        // ignore invalid URL
      }
    };

    const origPushState = window.history.pushState.bind(window.history);
    const origReplaceState = window.history.replaceState.bind(window.history);

    window.history.pushState = function (...args) {
      const res = origPushState(...args);
      stop();
      return res;
    };

    window.history.replaceState = function (...args) {
      const res = origReplaceState(...args);
      stop();
      return res;
    };

    const handlePopState = () => {
      stop();
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);

    return () => {
      clearTimers();
      window.history.pushState = origPushState;
      window.history.replaceState = origReplaceState;
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      className="zui-top-loader"
      style={{ height: `${height}px` }}
      role="progressbar"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div
        className="zui-top-loader-bar"
        style={color ? { backgroundColor: color } : undefined}
      />
    </div>
  );
}
