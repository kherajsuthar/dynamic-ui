"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ModalProps } from "../types";

function toNumericSize(val: number | string | undefined, fallback: number): number {
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return fallback;
}

export function Modal({
  open,
  onClose,
  placement = "center",
  title,
  subtitle,
  headerActions,
  footer,
  children,
  movable = placement === "center",
  resizable = true,
  backdropBlur = true,
  backdropColor,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  initialWidth,
  initialHeight,
  minWidth = 300,
  minHeight = 200,
  maxWidth = "95vw",
  maxHeight = "95vh",
  className = "",
  style,
  backdropClassName = "",
}: ModalProps) {
  const defaultW = toNumericSize(
    initialWidth,
    placement === "center" ? 560 : 420
  );
  const defaultH = initialHeight ? toNumericSize(initialHeight, 440) : undefined;

  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [size, setSize] = useState<{ width: number; height?: number }>({
    width: defaultW,
    height: defaultH,
  });

  const actionRef = useRef<
    | {
        type: "move";
        startX: number;
        startY: number;
        startOffset: { x: number; y: number };
        minOffsetX: number;
        maxOffsetX: number;
        minOffsetY: number;
        maxOffsetY: number;
      }
    | {
        type: "resize";
        edge: "left" | "right" | "bottom" | "corner";
        startX: number;
        startY: number;
        startW: number;
        startH: number;
      }
    | null
  >(null);

  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setOffset({ x: 0, y: 0 });
    setSize({ width: defaultW, height: defaultH });
  }, [open, placement, defaultW, defaultH]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const count = Number(document.body.dataset.zuiModalCount || 0) + 1;
    document.body.dataset.zuiModalCount = String(count);
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      const nextCount = Math.max(0, Number(document.body.dataset.zuiModalCount || 1) - 1);
      if (nextCount === 0) {
        delete document.body.dataset.zuiModalCount;
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      } else {
        document.body.dataset.zuiModalCount = String(nextCount);
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || !closeOnEscape || typeof document === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeOnEscape, onClose]);

  useEffect(() => {
    if (!open) return;

    const handlePointerMove = (e: PointerEvent) => {
      const act = actionRef.current;
      if (!act) return;

      const dx = e.clientX - act.startX;
      const dy = e.clientY - act.startY;

      if (act.type === "move") {
        const rawX = act.startOffset.x + dx;
        const rawY = act.startOffset.y + dy;
        setOffset({
          x: Math.max(act.minOffsetX, Math.min(act.maxOffsetX, rawX)),
          y: Math.max(act.minOffsetY, Math.min(act.maxOffsetY, rawY)),
        });
        return;
      }

      const maxW = typeof window !== "undefined" ? window.innerWidth - 16 : 1200;
      const maxH = typeof window !== "undefined" ? window.innerHeight - 16 : 900;

      let nextW = act.startW;
      let nextH = act.startH;

      if (act.edge === "right" || act.edge === "corner") {
        nextW = Math.max(minWidth, Math.min(maxW, act.startW + dx));
      } else if (act.edge === "left") {
        nextW = Math.max(minWidth, Math.min(maxW, act.startW - dx));
      }

      if (act.edge === "bottom" || act.edge === "corner") {
        nextH = Math.max(minHeight, Math.min(maxH, act.startH + dy));
      }

      setSize({
        width: nextW,
        height: placement === "center" ? (act.edge === "bottom" || act.edge === "corner" ? nextH : size.height) : undefined,
      });
    };

    const handlePointerUp = () => {
      actionRef.current = null;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [open, minWidth, minHeight, placement, size.height]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const resolvedBlur =
    backdropBlur === false
      ? undefined
      : backdropBlur === true
        ? "blur(4px)"
        : typeof backdropBlur === "number"
          ? `blur(${backdropBlur}px)`
          : `blur(${backdropBlur})`;

  return createPortal(
    <div
      className={`zui-modal-backdrop zui-modal-backdrop-${placement} ${
        backdropBlur !== false ? "zui-modal-backdrop-blur" : ""
      } ${backdropClassName}`}
      style={{
        ...(resolvedBlur
          ? { backdropFilter: resolvedBlur, WebkitBackdropFilter: resolvedBlur }
          : {}),
        ...(backdropColor ? { backgroundColor: backdropColor } : {}),
      }}
      onClick={() => closeOnBackdropClick && onClose()}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        className={`zui-modal-panel zui-modal-${placement} ${className}`}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: size.width,
          height: placement === "center" ? size.height : "100%",
          maxWidth,
          maxHeight: placement === "center" ? maxHeight : "100vh",
          transform:
            movable && (offset.x !== 0 || offset.y !== 0)
              ? `translate3d(${offset.x}px, ${offset.y}px, 0)`
              : undefined,
          ...style,
        }}
      >
        {(title || subtitle || headerActions || showCloseButton) && (
          <div
            className={`zui-modal-header ${
              movable ? "zui-modal-header-movable" : ""
            }`}
            onPointerDown={(e) => {
              if (!movable) return;
              const target = e.target as HTMLElement;
              if (target.closest("button")) return;
              const rect = panelRef.current?.getBoundingClientRect();
              const baseLeft = rect ? rect.left - offset.x : 0;
              const baseRight = rect ? rect.right - offset.x : window.innerWidth;
              const baseTop = rect ? rect.top - offset.y : 0;
              const baseBottom = rect ? rect.bottom - offset.y : window.innerHeight;

              actionRef.current = {
                type: "move",
                startX: e.clientX,
                startY: e.clientY,
                startOffset: offset,
                minOffsetX: -baseLeft,
                maxOffsetX: window.innerWidth - baseRight,
                minOffsetY: -baseTop,
                maxOffsetY: window.innerHeight - baseBottom,
              };
            }}
          >
            <div>
              {title && <h3 className="zui-modal-title">{title}</h3>}
              {subtitle && <p className="zui-modal-subtitle">{subtitle}</p>}
            </div>

            <div className="zui-modal-header-actions">
              {headerActions}
              {showCloseButton && (
                <button
                  type="button"
                  className="zui-input-action-btn"
                  onClick={onClose}
                  aria-label="Close modal"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}

        <div className="zui-modal-body">{children}</div>

        {footer && <div className="zui-modal-footer">{footer}</div>}

        {/* Side & Corner Resize Handles */}
        {resizable && (
          <>
            {(placement === "right" || placement === "center") && (
              <div
                className="zui-modal-resize-left"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const rect = panelRef.current?.getBoundingClientRect();
                  actionRef.current = {
                    type: "resize",
                    edge: "left",
                    startX: e.clientX,
                    startY: e.clientY,
                    startW: rect?.width ?? size.width,
                    startH: rect?.height ?? 400,
                  };
                }}
              />
            )}
            {(placement === "left" || placement === "center") && (
              <div
                className="zui-modal-resize-right"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const rect = panelRef.current?.getBoundingClientRect();
                  actionRef.current = {
                    type: "resize",
                    edge: "right",
                    startX: e.clientX,
                    startY: e.clientY,
                    startW: rect?.width ?? size.width,
                    startH: rect?.height ?? 400,
                  };
                }}
              />
            )}
            {placement === "center" && (
              <>
                <div
                  className="zui-modal-resize-bottom"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    const rect = panelRef.current?.getBoundingClientRect();
                    actionRef.current = {
                      type: "resize",
                      edge: "bottom",
                      startX: e.clientX,
                      startY: e.clientY,
                      startW: rect?.width ?? size.width,
                      startH: rect?.height ?? 400,
                    };
                  }}
                />
                <div
                  className="zui-modal-resize-corner"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    const rect = panelRef.current?.getBoundingClientRect();
                    actionRef.current = {
                      type: "resize",
                      edge: "corner",
                      startX: e.clientX,
                      startY: e.clientY,
                      startW: rect?.width ?? size.width,
                      startH: rect?.height ?? 400,
                    };
                  }}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
