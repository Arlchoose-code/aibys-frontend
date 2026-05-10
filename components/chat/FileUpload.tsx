"use client";

import { useRef, useState } from "react";
import { Paperclip } from "lucide-react";
import toast from "react-hot-toast";
import { ModelConfig } from "@/types";

const IMAGE_EXT = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

const DOC_EXT = [
  // Office
  ".pdf", ".docx", ".xlsx", ".pptx", ".epub",
  // Text / data
  ".txt", ".md", ".csv", ".log", ".rtf",
  ".json", ".xml", ".html", ".htm",
  ".yaml", ".yml", ".toml", ".ini", ".env",
  // Code
  ".py", ".js", ".ts", ".tsx", ".jsx",
  ".go", ".rs", ".java", ".kt",
  ".c", ".cpp", ".h", ".cs",
  ".php", ".rb", ".swift", ".dart",
  ".r", ".sql", ".graphql",
  ".sh", ".bat",
];

const MAX_SIZE_MB = 15;

/** Emoji icon per kategori file — ditampilkan di preview thumbnail */
export function getFileIcon(filename: string): string {
  const ext = "." + (filename.split(".").pop()?.toLowerCase() ?? "");
  if (IMAGE_EXT.includes(ext)) return "🖼️";
  if ([".pdf"].includes(ext)) return "📄";
  if ([".docx"].includes(ext)) return "📝";
  if ([".xlsx"].includes(ext)) return "📊";
  if ([".pptx"].includes(ext)) return "📽️";
  if ([".epub"].includes(ext)) return "📚";
  if ([".csv"].includes(ext)) return "📋";
  if ([".json", ".xml", ".yaml", ".yml", ".toml"].includes(ext)) return "🗂️";
  if ([".html", ".htm"].includes(ext)) return "🌐";
  if ([".sql"].includes(ext)) return "🛢️";
  if ([".sh", ".bat"].includes(ext)) return "⚙️";
  if ([".py", ".js", ".ts", ".tsx", ".jsx",
       ".go", ".rs", ".java", ".kt",
       ".c", ".cpp", ".h", ".cs",
       ".php", ".rb", ".swift", ".dart",
       ".r", ".graphql"].includes(ext)) return "💻";
  return "📄";
}

interface FileUploadProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  disabled?: boolean;
  supportsVision: boolean;
  supportsFiles: boolean;
  allModels: ModelConfig[];
}

export function FileUpload({
  files,
  onFilesChange,
  disabled,
  supportsVision,
  supportsFiles,
  allModels,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  // Build accept list dinamis berdasar kapabilitas model
  const acceptedExts: string[] = [];
  if (supportsVision) acceptedExts.push(...IMAGE_EXT);
  if (supportsFiles) acceptedExts.push(...DOC_EXT);

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return `${file.name} terlalu besar (max ${MAX_SIZE_MB}MB)`;
    }
    const ext = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
    const isImage = IMAGE_EXT.includes(ext);
    const isDoc = DOC_EXT.includes(ext);

    if (!isImage && !isDoc) {
      return `${file.name} — format tidak didukung`;
    }
    if (isImage && !supportsVision) {
      return `${file.name} — model ini tidak support gambar`;
    }
    if (isDoc && !supportsFiles) {
      return `${file.name} — model ini tidak support dokumen`;
    }
    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    const valid: File[] = [];
    for (const f of selected) {
      const err = validateFile(f);
      if (err) toast.error(err);
      else valid.push(f);
    }
    if (valid.length > 0) onFilesChange([...files, ...valid]);
    e.target.value = "";
  };

  const fullyDisabled = disabled || (!supportsVision && !supportsFiles);

  const suggestedModels = allModels.filter(
    (m) => m.is_active && (m.supports_vision || m.supports_files)
  );

  const tooltipText = (() => {
    if (!supportsVision && !supportsFiles) {
      if (suggestedModels.length > 0) {
        const names = suggestedModels.slice(0, 2).map((m) => m.display_name).join(", ");
        return `Model ini tidak support upload. Coba: ${names}`;
      }
      return "Model ini tidak support upload file";
    }
    const parts: string[] = [];
    if (supportsFiles) parts.push("dokumen & kode");
    if (supportsVision) parts.push("gambar");
    return `Upload ${parts.join(" / ")}`;
  })();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onMouseEnter={() => fullyDisabled && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        disabled={fullyDisabled}
        className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title={tooltipText}
      >
        <Paperclip className="w-4 h-4" />
      </button>

      {showTooltip && fullyDisabled && (
        <div className="absolute bottom-full left-0 mb-2 px-3 py-1.5 rounded-lg bg-[var(--foreground)] text-[var(--background)] text-xs whitespace-nowrap shadow-lg z-50 pointer-events-none">
          {tooltipText}
          <div className="absolute top-full left-4 w-2 h-2 -mt-1 rotate-45 bg-[var(--foreground)]" />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={acceptedExts.join(",")}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}