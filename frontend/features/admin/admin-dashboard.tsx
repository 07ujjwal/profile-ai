"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import ApiState from "@/components/ui/api-state";
import {
  getAdminSession,
  loginAdmin,
  logoutAdmin,
} from "@/lib/api/admin";
import DocumentsManager from "./documents-manager";
import ResourceManager, { RESOURCE_TABS, type ResourceKey } from "./resource-manager";

type SessionStatus = "checking" | "unauthenticated" | "authenticated";

export default function AdminDashboard() {
  const [sessionStatus, setSessionStatus] =
    useState<SessionStatus>("checking");
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedResource, setSelectedResource] =
    useState<ResourceKey>("projects");
  const [documentsSelected, setDocumentsSelected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminSession()
      .then((session) => {
        if (!active) return;
        if (session.authenticated && session.csrf_token) {
          setCsrfToken(session.csrf_token);
          setSessionStatus("authenticated");
        } else {
          setSessionStatus("unauthenticated");
        }
      })
      .catch((sessionError: unknown) => {
        if (!active) return;
        setError(
          sessionError instanceof Error
            ? sessionError.message
            : "Unable to check the admin session.",
        );
        setSessionStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const session = await loginAdmin({ username, password });
      if (!session.authenticated || !session.csrf_token) {
        throw new Error("The backend did not establish an admin session.");
      }
      setCsrfToken(session.csrf_token);
      setPassword("");
      setSessionStatus("authenticated");
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to sign in.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (!csrfToken || busy) return;
    setBusy(true);
    setError("");
    try {
      await logoutAdmin(csrfToken);
      setCsrfToken(null);
      setSessionStatus("unauthenticated");
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Unable to sign out.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (sessionStatus === "checking") {
    return (
      <main className="min-h-screen bg-[#050914] px-4 py-16 text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <ApiState status="loading" message="Checking administrator session..." />
        </div>
      </main>
    );
  }

  if (sessionStatus === "unauthenticated") {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050914] px-4 py-12 text-white">
        <div className="pointer-events-none absolute left-1/4 top-1/4 h-80 w-80 rounded-full bg-cyan-500/10 blur-[130px]" />
        <section className="neon-glass relative w-full max-w-md rounded-3xl p-6 sm:p-8">
          <p className="font-mono text-[10px] tracking-[0.25em] text-cyan-300">
            PROFILE AI / ADMIN
          </p>
          <h1 className="mt-3 text-2xl font-bold">Administrator sign in</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Sign in to manage portfolio records and uploaded documents.
          </p>

          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <label className="block space-y-2 text-sm text-slate-300">
              Username
              <input
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-cyan-400/40"
              />
            </label>
            <label className="block space-y-2 text-sm text-slate-300">
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-cyan-400/40"
              />
            </label>

            {error && (
              <p role="alert" className="rounded-lg bg-red-400/5 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Authenticating..." : "Sign in"}
            </button>
          </form>

          <a
            href="/"
            className="mt-5 inline-block text-xs text-slate-500 transition hover:text-cyan-300"
          >
            Return to portfolio
          </a>
        </section>
      </main>
    );
  }

  if (!csrfToken) {
    return (
      <main className="min-h-screen bg-[#050914] px-4 py-16 text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <ApiState
            status="error"
            message="The admin session is missing its CSRF token. Sign out and sign in again."
            onRetry={() => {
              setSessionStatus("unauthenticated");
              setError("");
            }}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050914] px-4 py-10 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 rounded-2xl border border-cyan-400/15 bg-[#07111f]/80 p-5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.25em] text-cyan-300">
              PROFILE AI / ADMIN CONSOLE
            </p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              Portfolio management
            </h1>
            <p className="mt-2 text-xs text-slate-400">
              Changes are written to the backend and reflected in the public portfolio.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 text-xs text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Authenticated
            </span>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={busy}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-xs text-slate-300 transition hover:border-red-400/30 hover:text-red-300 disabled:opacity-50"
            >
              Sign out
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="mb-5 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-300">
            {error}
          </p>
        )}

        <nav
          aria-label="Admin sections"
          className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-white/5 bg-white/[0.02] p-2"
        >
          {RESOURCE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-current={
                !documentsSelected && selectedResource === tab.key
                  ? "page"
                  : undefined
              }
              onClick={() => {
                setSelectedResource(tab.key);
                setDocumentsSelected(false);
              }}
              className={`shrink-0 rounded-xl px-4 py-3 text-xs font-semibold transition ${
                !documentsSelected && selectedResource === tab.key
                  ? "bg-cyan-400/10 text-cyan-300"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            aria-current={documentsSelected ? "page" : undefined}
            onClick={() => setDocumentsSelected(true)}
            className={`shrink-0 rounded-xl px-4 py-3 text-xs font-semibold transition ${
              documentsSelected
                ? "bg-cyan-400/10 text-cyan-300"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            Documents
          </button>
        </nav>

        {documentsSelected ? (
          <DocumentsManager csrfToken={csrfToken} />
        ) : (
          <ResourceManager
            key={selectedResource}
            resource={selectedResource}
            csrfToken={csrfToken}
          />
        )}
      </div>
    </main>
  );
}
