"use client";

import React from "react";
import type { TabsProps } from "../types";

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  size = "md",
  rightExtra,
  className = "",
  style,
}: TabsProps<T>) {
  return (
    <div
      className={`zui-tabs zui-tabs-${size} ${className}`.trim()}
      style={style}
    >
      <div className="zui-tabs-list" role="tablist">
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={item.disabled}
              onClick={() => {
                if (!item.disabled) onChange(item.value);
              }}
              className={`zui-tab ${active ? "zui-tab-active" : ""}`.trim()}
            >
              {item.icon && <span className="zui-tab-icon">{item.icon}</span>}
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge !== null && (
                <span className="zui-tab-badge">{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>
      {rightExtra && <div className="zui-tabs-extra">{rightExtra}</div>}
    </div>
  );
}
