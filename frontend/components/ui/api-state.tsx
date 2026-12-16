import { LoaderCircle, RotateCw } from "lucide-react";

interface ApiStateProps {
  status: "loading" | "error";
  message?: string;
  onRetry?: () => void;
}

export default function ApiState({
  status,
  message,
  onRetry,
}: ApiStateProps) {
  return (
    <div
      className="neon-glass flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl p-6 text-center"
      role={status === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      {status === "loading" ? (
        <>
          <LoaderCircle className="h-5 w-5 animate-spin text-cyan-300" />
          <p className="text-sm text-slate-400">
            {message || "Loading portfolio data..."}
          </p>
        </>
      ) : (
        <>
          <p className="text-sm text-red-300">
            {message || "Unable to load portfolio data."}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/20 px-3 py-2 text-xs text-cyan-300 transition hover:bg-cyan-400/10"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </>
      )}
    </div>
  );
}
