"use client";

import React, { forwardRef, useId, useState } from "react";
import type { InputProps } from "../types";

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    helperText,
    error,
    size = "md",
    variant = "outlined",
    leftIcon,
    rightIcon,
    clearable = false,
    onClear,
    showPasswordToggle = false,
    fullWidth = true,
    disabled = false,
    required = false,
    type = "text",
    value,
    onChange,
    containerClassName = "",
    inputClassName = "",
    className = "",
    id,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const resolvedType =
    isPassword && showPasswordToggle && showPassword ? "text" : type;

  const hasValue =
    value !== undefined && value !== null && String(value).length > 0;

  return (
    <div
      className={`zui-input-group ${fullWidth ? "zui-input-full" : ""} ${containerClassName} ${className}`}
    >
      {label && (
        <label htmlFor={inputId} className="zui-input-label">
          {label}
          {required && <span className="zui-input-required">*</span>}
        </label>
      )}

      <div
        className={`zui-input-box zui-input-variant-${variant} zui-input-size-${size} ${
          error ? "zui-input-error" : ""
        } ${disabled ? "zui-input-disabled" : ""}`}
      >
        {leftIcon && <span className="zui-input-affix">{leftIcon}</span>}

        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={`zui-input-field ${inputClassName}`}
          {...rest}
        />

        {clearable && hasValue && !disabled && (
          <button
            type="button"
            className="zui-input-action-btn"
            onClick={() => {
              onClear?.();
            }}
            aria-label="Clear input"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}

        {isPassword && showPasswordToggle && (
          <button
            type="button"
            className="zui-input-action-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        )}

        {rightIcon && <span className="zui-input-affix">{rightIcon}</span>}
      </div>

      {error ? (
        <span className="zui-input-error-text">{error}</span>
      ) : helperText ? (
        <span className="zui-input-helper">{helperText}</span>
      ) : null}
    </div>
  );
});
