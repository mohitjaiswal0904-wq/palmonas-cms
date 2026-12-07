"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useCms } from "@/lib/store";
import { writeSession } from "@/lib/session";

export function LoginScreen() {
  const cms = useCms();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function signIn(event: React.FormEvent) {
    event.preventDefault();
    const nextEmail = email.trim().toLowerCase();
    if (!nextEmail) {
      setError("Work email is required.");
      return;
    }
    if (!nextEmail.includes("@")) {
      setError("Enter a work email, such as aisha.kapoor@palmonas.studio.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }
    const person = cms.accessState().users.find((user) => user.email.toLowerCase() === nextEmail);
    if (!person || person.password !== password) {
      setError("That email and password do not match a person in this studio.");
      return;
    }
    if (person.status !== "active") {
      setError("This account is deactivated. A CMS administrator can turn it back on.");
      return;
    }
    writeSession(person.id);
    cms.setActiveUser(person.id);
    router.replace("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-6 text-ink">
      <form onSubmit={signIn} className="w-full max-w-md rounded-2xl border border-line bg-card px-8 py-8">
        <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Palmonas</p>
        <h1 className="mt-2 font-serif text-4xl">Sign in</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Use your work email. Sign-in stays with this studio.
        </p>
        <label className="mt-6 block text-xs text-muted">
          Work email
          <input
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brass"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="mt-4 block text-xs text-muted">
          Password
          <input
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brass"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="mt-4 text-sm text-[#8f3d3d]">{error}</p> : null}
        <button type="submit" className="mt-6 w-full rounded-full bg-ink px-4 py-2.5 text-sm text-white">
          Sign in
        </button>
      </form>
    </div>
  );
}
