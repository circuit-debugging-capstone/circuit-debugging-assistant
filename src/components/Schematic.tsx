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
    <section className="w-120 p-2 bg-[#111D35] rounded-xl">
      <div className="flex items-center justify-between ">
        <h2 className="font-bold">Reference Schematic</h2>

        <button
          type="button"
          className="flex items-center gap-2 text-[#00E5FF] px-3 py-1 font-bold cursor-pointer hover:underline"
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

      <div className="border-3 border-dashed border-[#344766] bg-[#030712] p-10 flex flex-col items-center justify-center">
        <p className="text-lg mb-6">Upload Reference Image (PNG, JPG, WebP)</p>

        {fileName && fileSize && (
          <div className="border border-[#344766] p-3 w-full bg-[#111D35] rounded-lg">
            {previewUrl && (
              <img
                src={previewUrl}
                alt={fileName}
                className="mb-3 max-h-60 object-contain mx-auto"
              />
            )}
            <p className="text-sm font-medium">{fileName}</p>
            <p className="text-sm text-gray-500">{fileSize}</p>
          </div>
        )}
      </div>
    </section>
  );
}
