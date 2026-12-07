import { useMemo, useRef, useState } from "react";

import { getApiErrorMessage, uploadMeetingAudio } from "../services/api";

const allowedExtensions = [".mp3", ".wav", ".m4a", ".ogg", ".webm", ".mp4"];

function UploadPanel({ onUploaded }) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const fileMetadata = useMemo(() => {
    if (!file) {
      return null;
    }

    const sizeInMb = file.size / 1024 / 1024;
    return {
      name: file.name,
      sizeLabel: `${sizeInMb.toFixed(2)} MB`,
    };
  }, [file]);

  function handleFileSelection(selectedFile) {
    setError("");
    if (!selectedFile) {
      setFile(null);
      return;
    }

    const lowerName = selectedFile.name.toLowerCase();
    const isSupported = allowedExtensions.some((extension) => lowerName.endsWith(extension));
    if (!isSupported) {
      setFile(null);
      setError(`Unsupported file type. Allowed formats: ${allowedExtensions.join(", ")}`);
      return;
    }

    setFile(selectedFile);
    if (!title.trim()) {
      setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
    }
  }

  function handleClearFile(event) {
    event.preventDefault();
    event.stopPropagation();
    setFile(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleLoadDemo() {
    if (isLoadingDemo || isUploading) {
      return;
    }

    setError("");
    setIsLoadingDemo(true);
    try {
      const response = await fetch("/sample-meeting.mp3");
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const blob = await response.blob();
      if (blob.size === 0) {
        throw new Error("Sample audio file is empty");
      }

      const demoFile = new File([blob], "q4-product-sync-demo.mp3", { type: "audio/mpeg" });
      setFile(demoFile);
      setTitle("Q4 Product Sync (Demo)");
      setError("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (loadError) {
      const reason = loadError instanceof Error && loadError.message ? ` (${loadError.message})` : "";
      setError(`Unable to load demo audio${reason}.`);
    } finally {
      setIsLoadingDemo(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Enter a meeting title before uploading.");
      return;
    }

    if (!file) {
      setError("Select an audio file before uploading.");
      return;
    }

    setIsUploading(true);
    try {
      const uploadedMeeting = await uploadMeetingAudio({ title: title.trim(), file });
      setTitle("");
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onUploaded(uploadedMeeting);
    } catch (uploadError) {
      setError(getApiErrorMessage(uploadError));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <section className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
      <div>
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-lg font-semibold tracking-[-0.02em] text-[#1F2328]">Upload recording</h1>
          <button
            className="shrink-0 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#0071E3] transition-colors duration-150 ease-out hover:border-[#0071E3]/40 hover:bg-[#F0F7FF] hover:text-[#005BB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isLoadingDemo || isUploading}
            onClick={handleLoadDemo}
            type="button"
          >
            {isLoadingDemo ? "Loading demo..." : "Load demo"}
          </button>
        </div>
        <p className="mt-1 text-sm leading-6 text-[#57606A]">
          Add an audio file to transcribe speech, generate a summary, and extract action items.
        </p>
      </div>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="block text-sm font-medium text-[#1F2328]">Meeting title</span>
          <input
            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-base text-[#1F2328] placeholder:text-[#57606A]/70 transition-colors duration-150 ease-out focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20 sm:text-sm"
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Weekly product sync"
            type="text"
            value={title}
          />
        </label>

        <div>
          <span className="block text-sm font-medium text-[#1F2328]">Audio file</span>
          <label
            className={`mt-1.5 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed px-4 py-5 text-center transition-colors duration-150 ease-out ${
              isDragging
                ? "border-[#0071E3] bg-[#F0F7FF]"
                : fileMetadata
                  ? "border-[#0071E3]/60 bg-[#F0F7FF]/60"
                  : "border-[#D1D5DB] bg-[#FBFBFA] hover:border-[#0071E3] hover:bg-[#F0F7FF]/60"
            }`}
            onDragLeave={() => setIsDragging(false)}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              handleFileSelection(event.dataTransfer.files?.[0]);
            }}
          >
            <input
              accept="audio/*,.mp4,.webm"
              className="sr-only"
              onChange={(event) => handleFileSelection(event.target.files?.[0])}
              ref={fileInputRef}
              type="file"
            />

            <svg
              aria-hidden="true"
              className={`h-5 w-5 transition-colors duration-150 ease-out ${
                isDragging || fileMetadata ? "text-[#0071E3]" : "text-[#57606A]"
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              viewBox="0 0 24 24"
            >
              <path
                d="M12 16V4m0 0-4 4m4-4 4 4M4 17v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {fileMetadata ? (
              <div className="mt-2.5 space-y-1">
                <p className="max-w-full break-all text-sm font-medium text-[#1F2328]">{fileMetadata.name}</p>
                <p className="font-mono text-xs tabular-nums text-[#57606A]">{fileMetadata.sizeLabel}</p>
                <button
                  className="mt-1 inline-block rounded-sm text-xs font-medium text-[#0071E3] underline underline-offset-2 transition-colors duration-150 ease-out hover:text-[#005BB5]"
                  onClick={handleClearFile}
                  type="button"
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="mt-2.5 space-y-1">
                <p className="text-sm font-medium text-[#1F2328]">Drop audio here or click to browse</p>
                <p className="font-mono text-xs text-[#57606A]">{allowedExtensions.join(", ")}</p>
              </div>
            )}
          </label>
        </div>

        {error && (
          <p className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm text-[#991B1B]" role="alert">
            {error}
          </p>
        )}

        <button
          className="w-full rounded-md bg-[#0071E3] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-[#005BB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isUploading || isLoadingDemo}
          type="submit"
        >
          {isUploading ? "1/2 Uploading audio..." : "Upload and summarize"}
        </button>
      </form>
    </section>
  );
}

export default UploadPanel;
