"use client";

import React, { forwardRef } from "react";
import type { ButtonProps } from "../types";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    rounded = "md",
    loading = false,
    loadingText,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled = false,
    type = "button",
    className = "",
    children,
    ...rest
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={`zui-btn zui-btn-${variant} zui-btn-${size} zui-btn-rounded-${rounded} ${
        fullWidth ? "zui-btn-full" : ""
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <>
          <span className="zui-spinner" aria-hidden="true" />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        <>
          {leftIcon && <span className="zui-btn-icon">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="zui-btn-icon">{rightIcon}</span>}
        </>
      )}
    </button>
  );
});
