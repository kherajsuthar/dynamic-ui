"use client";

import React, { useEffect, useRef, useState } from "react";
import type { DynamicImageProps } from "../types";

export function DynamicImage({
  src,
  alt = "",
  fallbackSrc,
  fallback,
  loadingSlot,
  aspectRatio,
  objectFit = "cover",
  rounded = "md",
  zoomOnHover = false,
  wrapperClassName = "",
  wrapperStyle,
  className = "",
  style,
  onLoad,
  onError,
  ...rest
}: DynamicImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const prevSrcRef = useRef<string | Blob | undefined>(src);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error"
  );
  const [activeSrc, setActiveSrc] = useState<string | Blob | undefined>(src);

  useEffect(() => {
    if (prevSrcRef.current === src) return;
    prevSrcRef.current = src;
    setActiveSrc(src);
    setStatus(src ? "loading" : "error");
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || status !== "loading") return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setStatus("loaded");
      } else if (fallbackSrc && activeSrc !== fallbackSrc) {
        setActiveSrc(fallbackSrc);
        setStatus("loading");
      } else {
        setStatus("error");
      }
    }
  }, [activeSrc, fallbackSrc, status]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (fallbackSrc && activeSrc !== fallbackSrc) {
      setActiveSrc(fallbackSrc);
      setStatus("loading");
    } else {
      setStatus("error");
    }
    onError?.(e);
  };

  return (
    <div
      className={`zui-img-wrap zui-img-rounded-${rounded} ${
        zoomOnHover ? "zui-img-zoom" : ""
      } ${wrapperClassName}`}
      style={{
        aspectRatio,
        ...wrapperStyle,
      }}
    >
      {status === "loading" &&
        (loadingSlot ?? <div className="zui-img-skeleton" aria-hidden="true" />)}

      {status === "error" ? (
        fallback ?? (
          <div className="zui-img-fallback" role="img" aria-label={alt || "Image unavailable"}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            <span>No image</span>
          </div>
        )
      ) : (
        <img
          ref={imgRef}
          src={activeSrc as string | undefined}
          alt={alt}
          className={`zui-img ${className}`}
          style={{
            objectFit,
            opacity: status === "loaded" ? 1 : 0,
            ...style,
          }}
          onLoad={(e) => {
            setStatus("loaded");
            onLoad?.(e);
          }}
          onError={handleError}
          {...rest}
        />
      )}
    </div>
  );
}

export { DynamicImage as Image };
