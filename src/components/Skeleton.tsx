"use client";

import React from "react";
import type { SkeletonProps } from "../types";

function toCss(val: number | string | undefined): string | undefined {
  if (val === undefined) return undefined;
  return typeof val === "number" ? `${val}px` : val;
}

export function Skeleton({
  variant = "rounded",
  animation = "shimmer",
  width,
  height,
  lines = 1,
  gap = 8,
  className = "",
  style,
}: SkeletonProps) {
  const defaultHeight =
    variant === "text" ? 14 : variant === "circular" ? 40 : 20;
  const defaultWidth = variant === "circular" ? 40 : "100%";

  if (lines > 1) {
    return (
      <div
        className={`zui-skeleton-stack ${className}`}
        style={{ gap: toCss(gap), ...style }}
        aria-busy="true"
        aria-live="polite"
      >
        {Array.from({ length: lines }).map((_, idx) => {
          const isLast = idx === lines - 1;
          return (
            <span
              key={idx}
              className={`zui-skeleton zui-skeleton-${variant} zui-skeleton-anim-${animation}`}
              style={{
                width: isLast && !width ? "72%" : toCss(width) ?? "100%",
                height: toCss(height) ?? toCss(defaultHeight),
              }}
            />
          );
        })}
      </div>
    );
  }

  return (
    <span
      aria-busy="true"
      aria-live="polite"
      className={`zui-skeleton zui-skeleton-${variant} zui-skeleton-anim-${animation} ${className}`}
      style={{
        width: toCss(width) ?? toCss(defaultWidth),
        height: toCss(height) ?? toCss(defaultHeight),
        ...style,
      }}
    />
  );
}
