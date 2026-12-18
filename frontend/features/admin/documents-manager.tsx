"use client";

import { useCallback, useEffect, useState } from "react";
import ApiState from "@/components/ui/api-state";
import {
  deleteDocument,
  getDocuments,
  uploadDocument,
} from "@/lib/api/documents";
import {
  rebuildKnowledgeBase,
  type KnowledgeBaseIngestionResult,
} from "@/lib/api/admin";
import type { DocumentRecord } from "@/types";

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface DocumentsManagerProps {
  csrfToken: string;
}

export default function DocumentsManager({
  csrfToken,
}: DocumentsManagerProps) {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [listStatus, setListStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [listError, setListError] = useState("");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ingestion, setIngestion] =
    useState<KnowledgeBaseIngestionResult | null>(null);

  const refresh = useCallback(async () => {
    setListStatus("loading");
    setListError("");
    try {
      setDocuments(await getDocuments(csrfToken));
      setListStatus("success");
    } catch (loadError) {
      setListStatus("error");
      setListError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load documents.",
      );
    }
  }, [csrfToken]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || busy) return;
    if (file.size > 4 * 1024 * 1024) {
      setError("PDF files must be 4 MB or smaller.");
      return;
    }

    const form = event.currentTarget;
    setBusy(true);
    setError("");
    setIngestion(null);
    try {
      await uploadDocument(title.trim(), file, csrfToken);
      setTitle("");
      setFile(null);
      form.reset();
      await refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload this PDF.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (documentId: number) => {
    if (!window.confirm("Delete this PDF and its metadata?")) return;
    setBusy(true);
    setError("");
    try {
      await deleteDocument(documentId, csrfToken);
      await refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete this PDF.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReindex = async () => {
    const confirmed = window.confirm(
      "Rebuild the RAG index from current portfolio records, uploaded PDFs, and public GitHub source? This replaces the existing index.",
    );
    if (!confirmed || busy) return;

    setBusy(true);
    setError("");
    setIngestion(null);
    try {
      setIngestion(await rebuildKnowledgeBase(csrfToken));
      await refresh();
    } catch (ingestionError) {
      setError(
        ingestionError instanceof Error
          ? ingestionError.message
          : "Knowledge-base ingestion failed.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="neon-glass rounded-2xl p-5 sm:p-6">
        <div className="mb-5">
          <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">
            DOCUMENT INGESTION
          </p>
          <h2 className="mt-2 text-lg font-bold text-white">
            Upload a portfolio PDF
          </h2>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Uploading stores the PDF as pending. It is not indexed until you
            explicitly rebuild the knowledge base.
          </p>
        </div>
        <form
          onSubmit={handleUpload}
          className="grid gap-4 md:grid-cols-[1fr_1.2fr_auto] md:items-end"
        >
          <label className="space-y-2 text-xs text-slate-400">
            Document title
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400/40"
            />
          </label>
          <label className="space-y-2 text-xs text-slate-400">
            PDF file (max 4 MB)
            <input
              required
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="block w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-cyan-400/10 file:px-3 file:py-1.5 file:text-cyan-300"
            />
          </label>
          <button
            type="submit"
            disabled={busy || !file}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Working..." : "Upload PDF"}
          </button>
        </form>

        <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-5 text-amber-200/80">
            Reindexing replaces the existing RAG index. It does not
            change the RAG prompt, embedding model, or retrieval settings.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleReindex()}
            className="shrink-0 rounded-xl border border-amber-400/25 bg-amber-400/5 px-4 py-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/10 disabled:opacity-50"
          >
            {busy ? "Working..." : "Rebuild RAG index"}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-400/5 p-3 text-xs text-red-300">
            {error}
          </p>
        )}
        {ingestion && (
          <div className="mt-4 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-4 text-xs text-emerald-200">
            <p role="status">
              {ingestion.message} Loaded {ingestion.documents_loaded} documents,
              created {ingestion.chunks_generated} chunks, and stored{" "}
              {ingestion.vectors_stored} vectors.
            </p>
            {ingestion.warnings && ingestion.warnings.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-amber-200">
                {ingestion.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="neon-glass rounded-2xl p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Uploaded documents</h2>
            {listStatus === "success" && (
              <p className="mt-1 text-xs text-slate-500">
                {documents.length} records
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400/30"
          >
            Refresh
          </button>
        </div>

        {listStatus === "loading" && <ApiState status="loading" />}
        {listStatus === "error" && (
          <ApiState status="error" message={listError} onRetry={refresh} />
        )}
        {listStatus === "success" &&
          (documents.length === 0 ? (
            <p className="rounded-xl border border-white/5 p-5 text-sm text-slate-400">
              No PDFs have been uploaded.
            </p>
          ) : (
            <div className="space-y-3">
              {documents.map((document) => (
                <article
                  key={document.id}
                  className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-950/30 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-white">
                      {document.title}
                    </h3>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {document.filename} · {formatFileSize(document.file_size)}{" "}
                      · {document.status}
                    </p>
                    {document.error_message && (
                      <p className="mt-1 text-xs text-red-300">
                        {document.error_message}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete(document.id)}
                    className="shrink-0 rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-300 hover:bg-red-400/10 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          ))}
      </section>
    </div>
  );
}
