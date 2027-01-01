# @kherajsuthar/dynamic-ui

Customizable, theme-aware UI component library (`Input`, `Button`, `DynamicImage`/`Image`, `ImageCrop`, `ImageUpload`, `Skeleton`, `DataList`, and movable/resizable `Modal`) for **React.js**, **Next.js**, and **Electron.js**.

![@kherajsuthar/dynamic-ui Preview](https://cdn.jsdelivr.net/npm/@kherajsuthar/dynamic-ui/assets/preview.jpg)

All components include default fallback colors and automatically inherit CSS tokens from `@kherajsuthar/dynamic-theme` when installed.

## Installation

```bash
npm i @kherajsuthar/dynamic-ui
```

## Components

- **`Input`**: Labels, helper/error text, icons, clearable, password toggle, `outlined | filled | ghost` variants.
- **`Button`**: `primary | secondary | outline | ghost | danger | success`, loading spinner, icons, sizes.
- **`DynamicImage` / `Image`**: Shimmer loading state, `fallbackSrc` and custom `fallback` UI, aspect ratio, zoom-on-hover.
- **`ImageCrop`**: Interactive crop box with aspect presets (`Free`, `1:1`, `16:9`, `4:3`), zoom, and output width/height resizing via Canvas.
- **`ImageUpload`**: Dashed dropzone with upload icon, drag-and-drop, file validation, previews, and optional inline `enableCrop`.
- **`Modal`**: `center` | `left` | `right` slide-in placement, blurred backdrop, header-draggable (`movable`), and edge/corner `resizable`.
- **`Skeleton`**: `text` | `circular` | `rectangular` | `rounded` variants, `shimmer` | `pulse` | `none` animations, multi-line `lines` support.
- **`DataList`**: Searchable select box (`mode="select"`) and autocomplete suggestions (`mode="autocomplete"`) with single/multi-select and infinite scroll pagination.
