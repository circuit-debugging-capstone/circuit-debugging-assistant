import { useEffect, useState } from "react";
import Header from "./components/Header";
import Schematic from "./components/Schematic";
import Circuit from "./components/Circuit";
import Chatbot from "./components/Chatbot";
import breadboardImage from "./assets/breadboard.jpg";

const appearances = ["Original", "Dark", "Light"] as const;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function App() {
  const [appearance, setAppearance] =
    useState<(typeof appearances)[number]>("Original");
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [referencePreview, setReferencePreview] = useState<string | undefined>(
    breadboardImage,
  );

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [circuitImages, setCircuitImages] = useState([
    { src: breadboardImage, name: "breadboard_top.jpg", size: "1.8 MB" },
  ]);

  // Preload the bundled breadboard.jpg as default File objects so Chat works out of the box
  useEffect(() => {
    fetch(breadboardImage)
      .then((res) => res.blob())
      .then((blob) => {
        const defaultRef = new File([blob], "reference_circuit.jpg", {
          type: blob.type || "image/jpeg",
        });
        const defaultPhoto = new File([blob], "breadboard_top.jpg", {
          type: blob.type || "image/jpeg",
        });
        setReferenceFile((prev) => prev ?? defaultRef);
        setPhotoFile((prev) => prev ?? defaultPhoto);
      })
      .catch((err) =>
        console.error("Failed to load default sample image:", err),
      );
  }, []);

  function handleSchematicSelect(file: File) {
    setReferenceFile(file);
    setReferencePreview(URL.createObjectURL(file));
  }

  function handleCircuitPhotoSelect(file: File) {
    setPhotoFile(file);
    const previewUrl = URL.createObjectURL(file);
    setCircuitImages((prev) => [
      { src: previewUrl, name: file.name, size: formatFileSize(file.size) },
      ...prev,
    ]);
  }

  return (
    <div className="workbench" data-appearance={appearance.toLowerCase()}>
      <div className="workbench-toolbar">
        <Header />
        <div className="appearance-picker" role="group" aria-label="Appearance">
          {appearances.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={appearance === option}
              onClick={() => setAppearance(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="workbench-layout">
        <aside className="workbench-sidebar" aria-labelledby="sessions-heading">
          <h2 id="sessions-heading">Sessions</h2>
          <ul>
            <li aria-current="true">
              LED Indicator Lab
              <span>Current sample</span>
            </li>
            <li>Voltage Divider Check</li>
            <li>Timer Breadboard</li>
          </ul>
        </aside>

        <main className="workbench-main">
          <h1 className="workbench-title">Visual Circuit Inspector</h1>
          <div className="workbench-previews">
            <Schematic
              fileName={referenceFile?.name ?? "reference_circuit.jpg"}
              fileSize={
                referenceFile ? formatFileSize(referenceFile.size) : "1.8 MB"
              }
              previewUrl={referencePreview}
              onFileSelect={handleSchematicSelect}
            />
            <Circuit
              images={circuitImages}
              onFileSelect={handleCircuitPhotoSelect}
            />
          </div>
        </main>

        <aside className="workbench-chat" aria-labelledby="assistant-heading">
          <h2 id="assistant-heading" className="workbench-title">
            Circuit Assistant
          </h2>
          <Chatbot referenceFile={referenceFile} photoFile={photoFile} />
        </aside>
      </div>
    </div>
  );
}

export default App;
