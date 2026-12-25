"use client";

import React from "react";
import type { ToggleProps } from "../types";

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = "md",
  className = "",
  id,
}: ToggleProps) {
  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const button = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={handleToggle}
      className={`zui-toggle zui-toggle-${size} ${checked ? "is-checked" : ""} ${
        disabled ? "is-disabled" : ""
      } ${!label && !description ? className : ""}`}
    >
      <span className="zui-toggle-thumb" />
    </button>
  );

  if (!label && !description) {
    return button;
  }

  return (
    <div
      className={`zui-toggle-row ${disabled ? "is-disabled" : ""} ${className}`}
      onClick={handleToggle}
    >
      <div className="zui-toggle-text">
        {label && <span className="zui-toggle-label">{label}</span>}
        {description && <span className="zui-toggle-desc">{description}</span>}
      </div>
      <div onClick={(e) => e.stopPropagation()}>{button}</div>
    </div>
  );
}
