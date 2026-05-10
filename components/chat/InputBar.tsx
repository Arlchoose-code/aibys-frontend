"use client";

import { useState, useRef, useCallback } from "react";
import { Send, Square, X } from "lucide-react";
import { clsx } from "clsx";
import { ToolToggle } from "./ToolToggle";
import { FileUpload, getFileIcon } from "./FileUpload";
import { ModelConfig } from "@/types";

interface InputBarProps {
  onSend: (content: string, files?: File[]) => void;
  onStop: () => void;
  streaming: boolean;
  think: boolean;
  search: boolean;
  onThinkChange: (val: boolean) => void;
  onSearchChange: (val: boolean) => void;
  disabled?: boolean;
  thinkEnabled: boolean;
  searchEnabled: boolean;
  supportsVision: boolean;
  supportsFiles: boolean;
  allModels: ModelConfig[];
}

export function InputBar({
  onSend,
  onStop,
  streaming,
  think,
  search,
  onThinkChange,
  onSearchChange,
  disabled,
  thinkEnabled,
  searchEnabled,
  supportsVision,
  supportsFiles,
  allModels,
}: InputBarProps) {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    const content = input.trim();
    if (!content && files.length === 0) return;
    if (streaming) return;
    onSend(content, files.length > 0 ? files : undefined);
    setInput("");
    setFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }, [input, files, streaming, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 200) + "px";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...dropped]);
  };

  const removeFile = (i: number) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  return (
    <div
      className="border border-[var(--border)] rounded-2xl bg-[var(--background)] overflow-hidden transition-all focus-within:border-zinc-400 focus-within:ring-1 focus-within:ring-zinc-200"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {/* File preview di atas textarea */}
      {files.length > 0 && (
        <div className="px-4 pt-3 pb-1 flex flex-wrap gap-2">
          {files.map((file, i) => {
            const isImg = file.type.startsWith("image/");
            return (
              <div key={i} className="relative group rounded-xl border border-[var(--border)] bg-[var(--surface-2)] overflow-hidden">
                {isImg ? (
                  <div className="w-16 h-16">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 flex flex-col items-center justify-center gap-1 px-2">
                    <span className="text-2xl">{getFileIcon(file.name)}</span>
                    <p className="text-[8px] text-[var(--muted)] text-center leading-tight line-clamp-2 break-all w-full">
                      {file.name}
                    </p>
                  </div>
                )}
                {!streaming && (
                  <button
                    onClick={() => removeFile(i)}
                    className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <textarea
  ref={textareaRef}
  value={input}
  onChange={handleInput}
  onKeyDown={handleKeyDown}
  placeholder="Message Aibys..."
  disabled={disabled || streaming}
  rows={1}
  className="w-full resize-none bg-transparent px-4 pt-3 pb-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none disabled:opacity-50 overflow-hidden"
  style={{ maxHeight: "200px", minHeight: "44px" }}
/>

      <div className="flex items-center justify-between px-3 pb-3 gap-2">
        <div className="flex items-center gap-1">
          <FileUpload
            files={files}
            onFilesChange={(newFiles) => setFiles((prev) => [...prev, ...newFiles])}
            disabled={streaming}
            supportsVision={supportsVision}
            supportsFiles={supportsFiles}
            allModels={allModels}
          />
          <ToolToggle
            think={think}
            search={search}
            onThinkChange={onThinkChange}
            onSearchChange={onSearchChange}
            thinkEnabled={thinkEnabled}
            searchEnabled={searchEnabled}
            allModels={allModels}
          />
        </div>
        <button
          onClick={streaming ? onStop : handleSend}
          disabled={!streaming && !input.trim() && files.length === 0}
          className={clsx(
            "flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-200 shrink-0",
            "bg-[var(--foreground)] text-[var(--background)] hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed"
          )}
        >
          {streaming ? <Square className="w-3.5 h-3.5 fill-current" /> : <Send className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}