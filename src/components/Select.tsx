"use client";

import React, { forwardRef } from "react";
import type { SelectProps } from "../types";

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    options,
    label,
    helperText,
    error,
    size = "md",
    fullWidth = true,
    className = "",
    containerClassName = "",
    placeholder,
    value,
    onChange,
    ...rest
  },
  ref
) {
  return (
    <div
      className={`zui-field ${fullWidth ? "zui-field-full" : ""} ${containerClassName}`}
    >
      {label && <label className="zui-label">{label}</label>}
      <div className={`zui-select-wrap zui-select-${size} ${error ? "has-error" : ""}`}>
        <select
          ref={ref}
          value={value}
          onChange={onChange}
          className={`zui-select ${className}`}
          {...rest}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={String(opt.value)} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="zui-select-chevron" aria-hidden="true">
          ▾
        </span>
      </div>
      {error ? (
        <span className="zui-error-text">{error}</span>
      ) : helperText ? (
        <span className="zui-helper-text">{helperText}</span>
      ) : null}
    </div>
  );
});
