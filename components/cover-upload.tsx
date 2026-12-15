"use client";

import { useRef, useState } from "react";

const input =
  "mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

/**
 * Cover image picker: uploads a device image to /api/upload (Cloudinary),
 * or accepts a pasted URL. Writes the final URL into the `coverImage` field.
 */
export default function CoverUpload({
  defaultValue = "",
  uploadEnabled,
}: {
  defaultValue?: string;
  uploadEnabled: boolean;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setStatus("uploading");
    setError("");
    const body = new FormData();
    body.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      setUrl(data.url);
      setStatus("done");
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Upload failed");
    }
  }

  return (
    <div>
      <input type="hidden" name="coverImage" value={url} />
      <span className="block text-sm font-medium">Cover image</span>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={!uploadEnabled || status === "uploading"}
          className="rounded-full border border-orange-300 px-4 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50 disabled:opacity-50"
        >
          {status === "uploading" ? "Uploading…" : "Upload from device"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <span className="text-xs text-zinc-500">or paste a link:</span>
        <input
          type="url"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setStatus("idle");
          }}
          placeholder="https://…"
          className={`${input} !mt-0 min-w-56 flex-1`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Cover preview" className="mt-3 h-32 w-full rounded-xl object-cover" />
      )}
    </div>
  );
}
