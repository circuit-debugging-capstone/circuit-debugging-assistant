import { useRef } from "react";
import upload from "../assets/upload.png";

type CircuitProps = {
  images: {
    src: string;
    name: string;
    size: string;
  }[];
  onFileSelect: (file: File) => void;
};

export default function Circuit({ images, onFileSelect }: CircuitProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <section className="flex min-w-0 flex-col rounded-xl bg-[var(--workbench-panel)] p-3">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">Actual Circuit Photos</h2>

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
          Upload New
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

      <div className="my-2 shrink-0" />

      <div className="flex max-h-[30rem] min-h-0 flex-1 flex-col items-center overflow-y-auto border border-dashed border-[var(--workbench-border)] bg-[var(--workbench-canvas)] p-3">
        <p className="mb-4 text-center text-sm">Upload a breadboard photo</p>

        {images.map((image, idx) => (
          <div
            key={`${image.name}-${idx}`}
            className="mb-3 w-full rounded-lg border border-[var(--workbench-border)] bg-[var(--workbench-panel)] p-3 last:mb-0"
          >
            <img
              src={image.src}
              alt={image.name}
              className="mx-auto mb-3 max-h-60 object-contain"
            />
            <p className="text-sm font-medium break-all">{image.name}</p>
            <p className="text-sm text-[color:var(--workbench-muted)]">
              {image.size}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
