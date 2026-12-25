import type {
  SelectHTMLAttributes,
  ButtonHTMLAttributes,
  CSSProperties,
  ImgHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react";

export type UiSize = "xs" | "sm" | "md" | "lg";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  size?: Exclude<UiSize, "xs">;
  variant?: "outlined" | "filled" | "ghost";
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  showPasswordToggle?: boolean;
  fullWidth?: boolean;
  containerClassName?: string;
  inputClassName?: string;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
  size?: UiSize;
  rounded?: "sm" | "md" | "lg" | "full";
  loading?: boolean;
  loadingText?: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export interface DynamicImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "placeholder"> {
  fallbackSrc?: string;
  fallback?: ReactNode;
  loadingSlot?: ReactNode;
  aspectRatio?: string;
  objectFit?: CSSProperties["objectFit"];
  rounded?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  zoomOnHover?: boolean;
  wrapperClassName?: string;
  wrapperStyle?: CSSProperties;
}

export interface ImageCropResult {
  blob: Blob;
  dataUrl: string;
  file: File;
  width: number;
  height: number;
}

export interface ImageCropProps {
  /** Image source URL, data URL, or File */
  src: string | File;
  /** Fixed aspect ratio (e.g. 1, 16/9, 4/3) or null for freeform */
  aspectRatio?: number | null;
  /** Optional target output width in px */
  outputWidth?: number;
  /** Optional target output height in px */
  outputHeight?: number;
  outputFormat?: "image/png" | "image/jpeg" | "image/webp";
  quality?: number;
  fileName?: string;
  showControls?: boolean;
  onCrop?: (result: ImageCropResult) => void;
  onCancel?: () => void;
  cropButtonLabel?: ReactNode;
  cancelButtonLabel?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface UploadedImageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
}

export interface ImageUploadProps {
  value?: UploadedImageItem[];
  onChange?: (files: UploadedImageItem[]) => void;
  onFilesSelected?: (files: File[]) => void;
  onError?: (message: string) => void;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  disabled?: boolean;
  enableCrop?: boolean;
  cropAspectRatio?: number | null;
  title?: ReactNode;
  subtitle?: ReactNode;
  uploadIcon?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface SkeletonProps {
  variant?: "text" | "circular" | "rectangular" | "rounded";
  animation?: "shimmer" | "pulse" | "none";
  width?: number | string;
  height?: number | string;
  /** Number of stacked lines (useful for text placeholders) */
  lines?: number;
  gap?: number | string;
  className?: string;
  style?: CSSProperties;
}

export interface ToggleProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  size?: Exclude<UiSize, "xs">;
  className?: string;
}

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  options: SelectOption[];
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  size?: Exclude<UiSize, "xs">;
  fullWidth?: boolean;
  containerClassName?: string;
}

export interface DataListOption<T = unknown> {
  value: string | number;
  label: string;
  description?: string;
  disabled?: boolean;
  data?: T;
}

export interface DataListProps<T = unknown> {
  options: DataListOption<T>[];
  value?: string | number | Array<string | number> | null;
  onChange?: (
    value: string | number | Array<string | number> | null,
    selectedOptions: DataListOption<T> | DataListOption<T>[] | null
  ) => void;
  /** 'select' (searchable dropdown) or 'autocomplete' (direct search input with suggestions) */
  mode?: "select" | "autocomplete";
  multiple?: boolean;
  label?: ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  clearable?: boolean;
  required?: boolean;
  /** Debounced server-side search callback; if omitted, client-side filtering is used */
  onSearch?: (query: string) => void;
  searchDebounceMs?: number;
  /** Infinite scroll pagination */
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  loadingMore?: boolean;
  /** Client-side incremental batch size when onLoadMore is not provided @default 20 */
  pageSize?: number;
  maxDropdownHeight?: number;
  emptyMessage?: ReactNode;
  renderOption?: (
    option: DataListOption<T>,
    state: { selected: boolean; highlighted: boolean }
  ) => ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type ModalPlacement = "center" | "left" | "right";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  placement?: ModalPlacement;
  title?: ReactNode;
  subtitle?: ReactNode;
  headerActions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  /** Enable dragging modal by its header @default true for center, false for side drawers unless enabled */
  movable?: boolean;
  /** Enable resizing modal from edges/corners @default true */
  resizable?: boolean;
  /** Blurred backdrop behind modal: true (12px), false, or custom px/CSS blur @default true */
  backdropBlur?: boolean | number | string;
  /** Custom backdrop color/tint */
  backdropColor?: string;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  initialWidth?: number | string;
  initialHeight?: number | string;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number | string;
  maxHeight?: number | string;
  className?: string;
  style?: CSSProperties;
  backdropClassName?: string;
}

export interface TabItem<T extends string = string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: UiSize;
  rightExtra?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
