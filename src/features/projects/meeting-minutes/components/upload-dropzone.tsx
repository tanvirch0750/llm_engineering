import { UploadCloud } from "lucide-react";

import { cn } from "@/lib/utils";

type UploadDropzoneProps = {
  fileName?: string;
  isDragging: boolean;
  disabled?: boolean;
  onFileChange: (file: File | null) => void;
  onDragStateChange: (isDragging: boolean) => void;
};

export function UploadDropzone({
  fileName,
  isDragging,
  disabled,
  onFileChange,
  onDragStateChange,
}: UploadDropzoneProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-background/70 px-6 py-12 text-center transition-colors",
        isDragging && "border-primary bg-primary/10",
        disabled && "cursor-not-allowed opacity-70"
      )}
      onDragEnter={() => onDragStateChange(true)}
      onDragLeave={() => onDragStateChange(false)}
      onDragOver={(event) => {
        event.preventDefault();
        onDragStateChange(true);
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDragStateChange(false);
        onFileChange(event.dataTransfer.files[0] ?? null);
      }}
    >
      <input
        type="file"
        accept="audio/*"
        className="sr-only"
        disabled={disabled}
        onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
      />
      <UploadCloud className="size-10 text-primary" />
      <div className="space-y-2">
        <p className="text-lg font-semibold">
          {fileName ? fileName : "Drop meeting audio here or click to choose file"}
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          Supports mp3, mp4, wav, webm, and m4a up to 20 MB.
        </p>
      </div>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-xs",
          disabled && "opacity-70"
        )}
      >
        Choose audio file
      </span>
    </label>
  );
}
