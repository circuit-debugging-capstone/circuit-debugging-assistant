import { useRef } from "react";
import upload from "../assets/upload.png";

type SchematicProps = {
  fileName?: string;
  fileSize?: string;
  previewUrl?: string;
  onFileSelect: (file: File) => void;
};

export default function Schematic({
  fileName,
  fileSize,
  previewUrl,
  onFileSelect,
}: SchematicProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <section className="flex min-w-0 flex-col rounded-xl bg-[var(--workbench-panel)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">Reference Schematic</h2>

        <button
          type="button"
          className="flex cursor-pointer items-center gap-2 px-2 py-1 font-bold text-[color:var(--workbench-accent)] hover:underline"
          onClick={() => fileInputRef.current?.click()}
        >
          <img
            src={upload}
            alt="upload icon"
            className="h-6 w-6 object-contain"
          />
          Replace
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onFileSelect(file);
            }
          }}
        />
      </div>

      <div className="my-2" />

      <div className="flex flex-1 flex-col items-center justify-center border border-dashed border-[var(--workbench-border)] bg-[var(--workbench-canvas)] p-3">
        <p className="mb-4 text-center text-sm">
          Upload Reference Image (PNG, JPG, WebP)
        </p>

        {fileName && fileSize && (
          <div className="w-full rounded-lg border border-[var(--workbench-border)] bg-[var(--workbench-panel)] p-3">
            {previewUrl && (
              <img
                src={previewUrl}
                alt={fileName}
                className="mb-3 max-h-60 object-contain mx-auto"
              />
            )}
            <p className="text-sm font-medium break-all">{fileName}</p>
            <p className="text-sm text-[color:var(--workbench-muted)]">
              {fileSize}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
