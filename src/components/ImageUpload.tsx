"use client";

import React, { useRef, useState } from "react";
import type { ImageCropResult, ImageUploadProps, UploadedImageItem } from "../types";
import { ImageCrop } from "./ImageCrop";
import { Modal } from "./Modal";

export function ImageUpload({
  value,
  onChange,
  onFilesSelected,
  onError,
  accept = "image/*",
  multiple = true,
  maxFiles,
  maxSizeMB = 10,
  disabled = false,
  enableCrop = false,
  cropAspectRatio = null,
  title = "Drag & drop images here, or click to upload",
  subtitle = "Supports PNG, JPG, WEBP",
  uploadIcon,
  className = "",
  style,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalFiles, setInternalFiles] = useState<UploadedImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [croppingItem, setCroppingItem] = useState<UploadedImageItem | null>(null);

  const items = value ?? internalFiles;

  const updateItems = (next: UploadedImageItem[]) => {
    if (value === undefined) {
      setInternalFiles(next);
    }
    onChange?.(next);
  };

  const handleIncomingFiles = (fileList: FileList | null) => {
    if (!fileList || disabled) return;
    const incoming = Array.from(fileList);
    const valid: UploadedImageItem[] = [];

    for (const file of incoming) {
      if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
        onError?.(`${file.name} exceeds ${maxSizeMB}MB limit`);
        continue;
      }
      valid.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
      });
    }

    if (valid.length === 0) return;

    let nextList = multiple ? [...items, ...valid] : [valid[0]];
    if (maxFiles && nextList.length > maxFiles) {
      nextList = nextList.slice(0, maxFiles);
    }

    onFilesSelected?.(valid.map((v) => v.file));
    updateItems(nextList);
  };

  const handleRemove = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (target) {
      URL.revokeObjectURL(target.previewUrl);
    }
    updateItems(items.filter((item) => item.id !== id));
  };

  const handleCropComplete = (result: ImageCropResult) => {
    if (!croppingItem) return;
    URL.revokeObjectURL(croppingItem.previewUrl);
    const next = items.map((item) =>
      item.id === croppingItem.id
        ? {
            ...item,
            file: result.file,
            previewUrl: result.dataUrl,
            size: result.file.size,
          }
        : item
    );
    updateItems(next);
    setCroppingItem(null);
  };

  return (
    <div className={`zui-upload-root ${className}`} style={style}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        className={`zui-upload-dropzone ${
          isDragging ? "zui-upload-dropzone-active" : ""
        } ${disabled ? "zui-upload-disabled" : ""}`}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          if (disabled) return;
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          if (disabled) return;
          e.preventDefault();
          setIsDragging(false);
          handleIncomingFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          style={{ display: "none" }}
          onChange={(e) => {
            handleIncomingFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="zui-upload-icon-wrap">
          {uploadIcon ?? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          )}
        </div>

        <div className="zui-upload-title">{title}</div>
        <div className="zui-upload-subtitle">
          {subtitle} {maxSizeMB ? `• Max ${maxSizeMB}MB` : ""}
        </div>
      </div>

      {items.length > 0 && (
        <div className="zui-upload-previews">
          {items.map((item) => (
            <div key={item.id} className="zui-upload-preview-card">
              <img
                src={item.previewUrl}
                alt={item.name}
                className="zui-upload-preview-img"
              />
              <button
                type="button"
                className="zui-upload-remove-btn"
                onClick={() => handleRemove(item.id)}
                aria-label={`Remove ${item.name}`}
              >
                ✕
              </button>
              <div className="zui-upload-preview-meta">
                <span className="zui-upload-preview-name" title={item.name}>
                  {item.name}
                </span>
                {enableCrop && (
                  <button
                    type="button"
                    className="zui-upload-crop-btn"
                    onClick={() => setCroppingItem(item)}
                  >
                    Crop
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {enableCrop && croppingItem && (
        <Modal
          open={Boolean(croppingItem)}
          onClose={() => setCroppingItem(null)}
          title={`Crop: ${croppingItem.name}`}
          initialWidth={640}
          movable
          resizable
        >
          <ImageCrop
            src={croppingItem.previewUrl}
            aspectRatio={cropAspectRatio}
            fileName={croppingItem.name}
            onCrop={handleCropComplete}
            onCancel={() => setCroppingItem(null)}
          />
        </Modal>
      )}
    </div>
  );
}
