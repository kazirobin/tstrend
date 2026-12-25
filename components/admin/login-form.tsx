"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !password) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !data?.ok) {
        setError(data?.error ?? "That password is not correct.");
        setSubmitting(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not connect to the store. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-6 flex flex-col items-center text-center">
        <Image
          src="/logo.webp"
          alt="TS Trend Collection"
          width={800}
          height={652}
          priority
          className="h-24 w-auto"
        />
        <p className="display-title mt-1 text-2xl font-semibold tracking-[0.03em]">
          TS Trend Collection
        </p>
      </div>

      <div className="card-soft p-7 sm:p-9">
        <span className="flex size-12 items-center justify-center rounded-full bg-cream text-clay">
          <Lock className="size-5" strokeWidth={1.7} />
        </span>
        <p className="eyebrow mt-6">Store studio</p>
        <h1 className="display-title mt-2 text-4xl">Admin sign in</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Enter the admin password to manage products and orders.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="password" className="field-label">
              Admin password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              autoFocus
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field"
              placeholder="Your admin password"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm text-clay-dark"
            >
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={submitting || !password} className="btn btn-primary w-full">
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-xs leading-relaxed text-muted">
          The password is set in the <code className="rounded bg-cream px-1.5 py-0.5">ADMIN_PASSWORD</code>{" "}
          variable in your <code className="rounded bg-cream px-1.5 py-0.5">.env.local</code> file.
        </p>
      </div>

      <p className="mt-6 text-center text-sm">
        <Link href="/" className="link-line text-muted hover:text-ink">
          ← Back to the store
        </Link>
      </p>
    </div>
  );
}
