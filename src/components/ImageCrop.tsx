"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ImageCropProps } from "../types";
import { Button } from "./Button";

interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

type DragMode =
  | { kind: "move"; startX: number; startY: number; startBox: CropBox }
  | {
      kind: "resize";
      handle: "nw" | "ne" | "sw" | "se";
      startX: number;
      startY: number;
      startBox: CropBox;
    }
  | null;

export function ImageCrop({
  src,
  aspectRatio: initialAspect = null,
  outputWidth: initialOutputWidth,
  outputHeight: initialOutputHeight,
  outputFormat = "image/png",
  quality = 0.92,
  fileName = "cropped-image.png",
  showControls = true,
  onCrop,
  onCancel,
  cropButtonLabel = "Apply Crop",
  cancelButtonLabel = "Cancel",
  className = "",
  style,
}: ImageCropProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [resolvedSrc, setResolvedSrc] = useState<string>("");
  const [aspectRatio, setAspectRatio] = useState<number | null>(initialAspect);
  const [zoom, setZoom] = useState<number>(1);
  const [targetWidth, setTargetWidth] = useState<string>(
    initialOutputWidth ? String(initialOutputWidth) : ""
  );
  const [targetHeight, setTargetHeight] = useState<string>(
    initialOutputHeight ? String(initialOutputHeight) : ""
  );
  const [box, setBox] = useState<CropBox>({ x: 40, y: 30, width: 200, height: 150 });
  const dragRef = useRef<DragMode>(null);

  useEffect(() => {
    if (typeof src === "string") {
      setResolvedSrc(src);
      return;
    }
    const url = URL.createObjectURL(src);
    setResolvedSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [src]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;

      const rect = stage.getBoundingClientRect();
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const minSize = 36;

      if (drag.kind === "move") {
        const nextX = Math.max(0, Math.min(rect.width - drag.startBox.width, drag.startBox.x + dx));
        const nextY = Math.max(0, Math.min(rect.height - drag.startBox.height, drag.startBox.y + dy));
        setBox({ ...drag.startBox, x: nextX, y: nextY });
        return;
      }

      let { x, y, width, height } = drag.startBox;
      if (drag.handle.includes("e")) {
        width = Math.max(minSize, Math.min(rect.width - x, drag.startBox.width + dx));
      }
      if (drag.handle.includes("s")) {
        height = Math.max(minSize, Math.min(rect.height - y, drag.startBox.height + dy));
      }
      if (drag.handle.includes("w")) {
        const newX = Math.max(0, Math.min(drag.startBox.x + drag.startBox.width - minSize, drag.startBox.x + dx));
        width = drag.startBox.width + (drag.startBox.x - newX);
        x = newX;
      }
      if (drag.handle.includes("n")) {
        const newY = Math.max(0, Math.min(drag.startBox.y + drag.startBox.height - minSize, drag.startBox.y + dy));
        height = drag.startBox.height + (drag.startBox.y - newY);
        y = newY;
      }

      if (aspectRatio) {
        height = Math.max(minSize, width / aspectRatio);
        if (y + height > rect.height) {
          height = rect.height - y;
          width = height * aspectRatio;
        }
      }

      setBox({ x, y, width, height });
    };

    const handlePointerUp = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [aspectRatio]);

  const applyAspectPreset = (ratio: number | null) => {
    setAspectRatio(ratio);
    if (!ratio || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    setBox((prev) => {
      const nextH = Math.min(rect.height - prev.y, prev.width / ratio);
      const nextW = nextH * ratio;
      return { ...prev, width: Math.max(40, nextW), height: Math.max(40, nextH) };
    });
  };

  const handleApplyCrop = () => {
    const img = imgRef.current;
    const stage = stageRef.current;
    if (!img || !stage || !img.naturalWidth) return;

    const stageRect = stage.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();

    const scaleX = img.naturalWidth / imgRect.width;
    const scaleY = img.naturalHeight / imgRect.height;

    const imgOffsetX = imgRect.left - stageRect.left;
    const imgOffsetY = imgRect.top - stageRect.top;

    const sx = Math.max(0, (box.x - imgOffsetX) * scaleX);
    const sy = Math.max(0, (box.y - imgOffsetY) * scaleY);
    const sw = Math.min(img.naturalWidth - sx, box.width * scaleX);
    const sh = Math.min(img.naturalHeight - sy, box.height * scaleY);

    const outW = Math.max(1, Number(targetWidth) || Math.round(sw));
    const outH = Math.max(1, Number(targetHeight) || Math.round(sh));

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, sx, sy, Math.max(1, sw), Math.max(1, sh), 0, 0, outW, outH);

    const dataUrl = canvas.toDataURL(outputFormat, quality);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], fileName, { type: outputFormat });
        onCrop?.({ blob, dataUrl, file, width: outW, height: outH });
      },
      outputFormat,
      quality
    );
  };

  return (
    <div className={`zui-crop-root ${className}`} style={style}>
      <div ref={stageRef} className="zui-crop-stage">
        {resolvedSrc && (
          <img
            ref={imgRef}
            src={resolvedSrc}
            alt="Crop preview"
            crossOrigin="anonymous"
            className="zui-crop-img"
            style={{ transform: `scale(${zoom})` }}
            onLoad={() => {
              if (!stageRef.current) return;
              const r = stageRef.current.getBoundingClientRect();
              const w = Math.round(r.width * 0.6);
              const h = aspectRatio ? Math.round(w / aspectRatio) : Math.round(r.height * 0.65);
              setBox({
                x: Math.round((r.width - w) / 2),
                y: Math.round((r.height - h) / 2),
                width: w,
                height: Math.min(r.height - 20, h),
              });
            }}
          />
        )}

        <div
          className="zui-crop-box"
          style={{
            left: box.x,
            top: box.y,
            width: box.width,
            height: box.height,
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            dragRef.current = {
              kind: "move",
              startX: e.clientX,
              startY: e.clientY,
              startBox: box,
            };
          }}
        >
          {(["nw", "ne", "sw", "se"] as const).map((handle) => (
            <span
              key={handle}
              className={`zui-crop-handle zui-crop-handle-${handle}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                dragRef.current = {
                  kind: "resize",
                  handle,
                  startX: e.clientX,
                  startY: e.clientY,
                  startBox: box,
                };
              }}
            />
          ))}
        </div>
      </div>

      {showControls && (
        <div className="zui-crop-controls">
          <div className="zui-crop-control-group">
            {[
              { label: "Free", ratio: null },
              { label: "1:1", ratio: 1 },
              { label: "16:9", ratio: 16 / 9 },
              { label: "4:3", ratio: 4 / 3 },
            ].map((preset) => (
              <Button
                key={preset.label}
                size="xs"
                variant={aspectRatio === preset.ratio ? "primary" : "outline"}
                onClick={() => applyAspectPreset(preset.ratio)}
              >
                {preset.label}
              </Button>
            ))}

            <label className="zui-crop-resize-inputs">
              <span>Zoom</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="zui-crop-control-group">
            <div className="zui-crop-resize-inputs">
              <span>W:</span>
              <input
                type="number"
                className="zui-crop-num-input"
                placeholder="Auto"
                value={targetWidth}
                onChange={(e) => setTargetWidth(e.target.value)}
              />
              <span>H:</span>
              <input
                type="number"
                className="zui-crop-num-input"
                placeholder="Auto"
                value={targetHeight}
                onChange={(e) => setTargetHeight(e.target.value)}
              />
            </div>

            {onCancel && (
              <Button size="sm" variant="outline" onClick={onCancel}>
                {cancelButtonLabel}
              </Button>
            )}
            <Button size="sm" variant="primary" onClick={handleApplyCrop}>
              {cropButtonLabel}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
