"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import type { DataListOption, DataListProps } from "../types";

export function DataList<T = unknown>({
  options,
  value,
  onChange,
  mode = "select",
  multiple = false,
  label,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  helperText,
  error,
  disabled = false,
  clearable = true,
  required = false,
  onSearch,
  searchDebounceMs = 250,
  onLoadMore,
  hasMore = false,
  loading = false,
  loadingMore = false,
  pageSize = 20,
  maxDropdownHeight = 240,
  emptyMessage = "No matching results",
  renderOption,
  className = "",
  style,
}: DataListProps<T>) {
  const autoId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [clientVisibleCount, setClientVisibleCount] = useState(pageSize);

  // Close on outside click
  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  // Debounced server-side search
  useEffect(() => {
    if (!onSearch) return;
    const timer = setTimeout(() => {
      onSearch(query);
    }, searchDebounceMs);
    return () => clearTimeout(timer);
  }, [query, onSearch, searchDebounceMs]);

  const filteredOptions = useMemo(() => {
    if (onSearch) return options;
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q))
    );
  }, [options, query, onSearch]);

  const visibleOptions = useMemo(() => {
    if (onLoadMore) return filteredOptions;
    return filteredOptions.slice(0, clientVisibleCount);
  }, [filteredOptions, onLoadMore, clientVisibleCount]);

  const effectiveHasMore = onLoadMore
    ? hasMore
    : clientVisibleCount < filteredOptions.length;

  // Infinite scroll IntersectionObserver
  useEffect(() => {
    if (!open || !effectiveHasMore || loadingMore || loading) return;
    const sentinel = sentinelRef.current;
    const root = listRef.current;
    if (!sentinel || !root || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          if (onLoadMore) {
            onLoadMore();
          } else {
            setClientVisibleCount((prev) => prev + pageSize);
          }
        }
      },
      { root, rootMargin: "40px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [open, effectiveHasMore, loadingMore, loading, onLoadMore, pageSize]);

  const selectedValues = useMemo<(string | number)[]>(() => {
    if (value === null || value === undefined) return [];
    return Array.isArray(value) ? value : [value];
  }, [value]);

  const selectedOptions = useMemo(
    () => options.filter((opt) => selectedValues.includes(opt.value)),
    [options, selectedValues]
  );

  const handleSelectOption = (opt: DataListOption<T>) => {
    if (opt.disabled) return;
    if (multiple) {
      const exists = selectedValues.includes(opt.value);
      const nextVals = exists
        ? selectedValues.filter((v) => v !== opt.value)
        : [...selectedValues, opt.value];
      const nextOpts = options.filter((o) => nextVals.includes(o.value));
      onChange?.(nextVals, nextOpts);
      if (mode === "autocomplete") setQuery("");
    } else {
      onChange?.(opt.value, opt);
      if (mode === "autocomplete") {
        setQuery(opt.label);
      }
      setOpen(false);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(multiple ? [] : null, multiple ? [] : null);
    setQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        Math.min(visibleOptions.length - 1, prev + 1)
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = visibleOptions[highlightedIndex];
      if (target) handleSelectOption(target);
    }
  };

  const displaySingleLabel =
    !multiple && selectedOptions[0] ? selectedOptions[0].label : "";

  return (
    <div
      ref={rootRef}
      className={`zui-datalist-root ${className}`}
      style={style}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label htmlFor={autoId} className="zui-input-label">
          {label}
          {required && <span className="zui-input-required">*</span>}
        </label>
      )}

      {mode === "autocomplete" ? (
        <div
          className={`zui-input-box zui-input-size-md ${
            error ? "zui-input-error" : ""
          } ${disabled ? "zui-input-disabled" : ""}`}
        >
          <input
            id={autoId}
            type="text"
            className="zui-input-field"
            placeholder={placeholder}
            value={query}
            disabled={disabled}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setClientVisibleCount(pageSize);
              setOpen(true);
            }}
          />
          {clearable && (query || selectedValues.length > 0) && !disabled && (
            <button
              type="button"
              className="zui-input-action-btn"
              onClick={handleClear}
              aria-label="Clear"
            >
              ✕
            </button>
          )}
        </div>
      ) : (
        <div
          id={autoId}
          role="combobox"
          aria-expanded={open}
          tabIndex={disabled ? -1 : 0}
          className={`zui-datalist-trigger zui-input-box zui-input-size-md ${
            error ? "zui-input-error" : ""
          } ${disabled ? "zui-input-disabled" : ""}`}
          onClick={() => !disabled && setOpen((prev) => !prev)}
        >
          <div className="zui-datalist-value">
            {multiple && selectedOptions.length > 0 ? (
              <div className="zui-datalist-tags">
                {selectedOptions.map((opt) => (
                  <span key={opt.value} className="zui-datalist-tag">
                    <span>{opt.label}</span>
                    <button
                      type="button"
                      className="zui-datalist-tag-x"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectOption(opt);
                      }}
                      aria-label={`Remove ${opt.label}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : displaySingleLabel ? (
              <span className="zui-datalist-text">{displaySingleLabel}</span>
            ) : (
              <span className="zui-datalist-placeholder">{placeholder}</span>
            )}
          </div>

          <div className="zui-datalist-trigger-icons">
            {clearable && selectedValues.length > 0 && !disabled && (
              <button
                type="button"
                className="zui-input-action-btn"
                onClick={handleClear}
                aria-label="Clear selection"
              >
                ✕
              </button>
            )}
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{
                transform: open ? "rotate(180deg)" : undefined,
                transition: "transform 150ms ease",
              }}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>
      )}

      {open && (
        <div className="zui-datalist-popover">
          {mode === "select" && (
            <div className="zui-datalist-search-wrap">
              <input
                type="text"
                autoFocus
                className="zui-datalist-search-input"
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setClientVisibleCount(pageSize);
                  setHighlightedIndex(0);
                }}
              />
            </div>
          )}

          <div
            ref={listRef}
            className="zui-datalist-list"
            style={{ maxHeight: maxDropdownHeight }}
            role="listbox"
          >
            {loading && visibleOptions.length === 0 ? (
              <div className="zui-datalist-status">Loading...</div>
            ) : visibleOptions.length === 0 ? (
              <div className="zui-datalist-status">{emptyMessage}</div>
            ) : (
              visibleOptions.map((opt, idx) => {
                const isSelected = selectedValues.includes(opt.value);
                const isHighlighted = idx === highlightedIndex;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    className={`zui-datalist-option ${
                      isSelected ? "zui-datalist-option-selected" : ""
                    } ${isHighlighted ? "zui-datalist-option-highlighted" : ""}`}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleSelectOption(opt)}
                  >
                    {renderOption ? (
                      renderOption(opt, {
                        selected: isSelected,
                        highlighted: isHighlighted,
                      })
                    ) : (
                      <>
                        <div className="zui-datalist-option-main">
                          <span className="zui-datalist-option-label">
                            {opt.label}
                          </span>
                          {opt.description && (
                            <span className="zui-datalist-option-desc">
                              {opt.description}
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <span className="zui-datalist-check">✓</span>
                        )}
                      </>
                    )}
                  </button>
                );
              })
            )}

            {effectiveHasMore && (
              <div ref={sentinelRef} className="zui-datalist-sentinel">
                {loadingMore ? "Loading more..." : "Scroll for more..."}
              </div>
            )}
          </div>
        </div>
      )}

      {error ? (
        <span className="zui-input-error-text">{error}</span>
      ) : helperText ? (
        <span className="zui-input-helper">{helperText}</span>
      ) : null}
    </div>
  );
}
