"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, pass }),
      });

      if (!response.ok) {
        setError("Login failed. Check your username and password.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Login service is unavailable.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-3xl font-bold text-white">
        SysDash Login
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-5 rounded-xl border border-slate-600 bg-slate-800 p-6"
      >
        <div>
          <label htmlFor="user" className="mb-2 block">
            Username
          </label>
          <input
            id="user"
            value={user}
            onChange={(event) => setUser(event.target.value)}
            autoComplete="username"
            required
            className="w-full rounded-lg border border-slate-500 bg-slate-900 px-4 py-3 text-white"
          />
        </div>

        <div>
          <label htmlFor="pass" className="mb-2 block">
            Password
          </label>
          <input
            id="pass"
            type="password"
            value={pass}
            onChange={(event) => setPass(event.target.value)}
            autoComplete="current-password"
            required
            className="w-full rounded-lg border border-slate-500 bg-slate-900 px-4 py-3 text-white"
          />
        </div>

        {error && (
          <p role="alert" className="text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-sky-700 px-5 py-3 font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
