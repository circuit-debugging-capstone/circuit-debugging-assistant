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
    <section className="w-120 p-2 flex flex-col h-full bg-[#111D35] rounded-xl">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="font-bold">Actual Circuit Photos</h2>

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

      <div className="min-h-0 flex-1 overflow-y-auto border-3 border-dashed border-[#344766] bg-[#030712] p-10 flex flex-col items-center">
        <p className="text-lg mb-6">Upload a breadboard photo</p>

        {images.map((image, idx) => (
          <div
            key={`${image.name}-${idx}`}
            className="border border-[#344766] p-3 w-full mb-5 bg-[#111D35] rounded-lg"
          >
            <img src={image.src} alt={image.name} className="mb-3" />
            <p className="text-sm font-medium">{image.name}</p>
            <p className="text-sm text-gray-500">{image.size}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
