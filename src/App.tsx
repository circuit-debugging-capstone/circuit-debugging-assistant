import { useEffect, useState } from "react";
import Header from "./components/Header";
import Schematic from "./components/Schematic";
import Circuit from "./components/Circuit";
import Chatbot from "./components/Chatbot";
import breadboardImage from "./assets/breadboard.jpg";

import SignUp from "./components/SignUp";
import SignIn from "./components/SignIn";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getCsrfToken() {
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrftoken="));

  return cookie ? cookie.split("=")[1] : "";
}

function App() {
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

  const [user, setUser] = useState<{ username: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch(
          "http://localhost:8000/api/auth/session/",
          { credentials: "include" },
        );

        const data = await response.json();
        setUser(data.user);
      } catch (error) {
        console.error("Failed to check session:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    checkSession();
  }, []);

  if (isLoading) {
    return <p>Loading...</p>;
  }

  async function handleLogout() {
    const response = await fetch("http://localhost:8000/api/auth/sign-out/", {
      method: "POST",
      credentials: "include",
      headers: {
        "X-CSRFToken": getCsrfToken(),
      },
    });

    if (response.ok) {
      setUser(null);
    }
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" />} />
        <Route path="/signup" element={<SignUp onLogin={setUser} />} />
        <Route path="/signin" element={<SignIn onLogin={setUser} />} />
        <Route
          path="/home"
          element={
            user ? (
              <div className="min-h-screen font-serif">
                <Header user={user} onLogout={handleLogout} />

                <div className="flex">
                  <div>
                    <h2 className="mt-5 text-2xl font-bold px-4">
                      Visual Circuit Inspector
                    </h2>
                    <div className="flex">
                      <div className="p-4">
                        <Schematic
                          fileName={
                            referenceFile?.name ?? "reference_circuit.jpg"
                          }
                          fileSize={
                            referenceFile
                              ? formatFileSize(referenceFile.size)
                              : "1.8 MB"
                          }
                          previewUrl={referencePreview}
                          onFileSelect={handleSchematicSelect}
                        />
                      </div>

                      <div className="p-4 h-[70vh]">
                        <Circuit
                          images={circuitImages}
                          onFileSelect={handleCircuitPhotoSelect}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="mt-5 text-2xl font-bold px-4">
                      Circuit Assistant
                    </h2>

                    <div className="p-4 h-[70vh]">
                      <Chatbot
                        referenceFile={referenceFile}
                        photoFile={photoFile}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Navigate to="/signin" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
