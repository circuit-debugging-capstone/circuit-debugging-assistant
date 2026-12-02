// added
import { useState } from "react";

type Prediction = {
  class: string;
  confidence: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

type DetectionResult = {
  image: { width: number; height: number };
  predictions: Prediction[];
};

export default function NewBreadboard({
  src,
  photo,
}: {
  src: string;
  photo: File;
}) {
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function runDetection() {
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const body = new FormData();
      body.append("photo", photo);
      const response = await fetch("/api/breadboard/detect/", {
        method: "POST",
        body,
      });
      if (!response.ok) {
        const failure = await response.json().catch(() => ({}));
        throw new Error(
          failure.error ||
            failure.photo?.[0] ||
            "NewBreadboard request failed.",
        );
      }
      setResult(await response.json());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "NewBreadboard request failed.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mb-3 space-y-2">
      <div className="relative overflow-hidden">
        <img src={src} alt={photo.name} className="block w-full" />
        {result?.predictions.map((prediction, index) => (
          <div
            key={index}
            className="absolute border-2 border-sky-400"
            title={`${prediction.class} · ${Math.round(prediction.confidence * 100)}%`}
            style={{
              left: `${((prediction.x - prediction.width / 2) / result.image.width) * 100}%`,
              top: `${((prediction.y - prediction.height / 2) / result.image.height) * 100}%`,
              width: `${(prediction.width / result.image.width) * 100}%`,
              height: `${(prediction.height / result.image.height) * 100}%`,
            }}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={runDetection}
        disabled={isLoading}
        className="border px-3 py-1 text-sm font-bold disabled:opacity-50"
      >
        {isLoading ? "Running NewBreadboard…" : "Run NewBreadboard"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {result &&
        (result.predictions.length === 0 ? (
          <p role="status" className="text-sm">
            No detections.
          </p>
        ) : (
          <details className="text-sm">
            <summary className="cursor-pointer">
              Detections ({result.predictions.length})
            </summary>
            <ul className="list-disc pl-5">
              {result.predictions.map((prediction, index) => (
                <li key={index}>
                  {prediction.class} · {Math.round(prediction.confidence * 100)}
                  %
                </li>
              ))}
            </ul>
          </details>
        ))}
    </div>
  );
}
