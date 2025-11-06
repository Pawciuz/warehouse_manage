"use client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName }),
      });
      if (res.status === 409) {
        setError("Użytkownik już istnieje");
        return;
      }
      if (!res.ok) {
        setError("Błąd rejestracji");
        return;
      }
      const si = await signIn("credentials", { redirect: false, email, password });
      if (si?.error) {
        router.push("/login");
      } else {
        router.push("/");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-6 border dark:border-gray-700 rounded flex flex-col gap-4 bg-white dark:bg-gray-800">
        <h1 className="text-xl font-semibold">Rejestracja</h1>
        <input aria-label="Imię i nazwisko" value={fullName} onChange={(e)=>setFullName(e.target.value)} placeholder="Imię i nazwisko" className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400" required />
        <input aria-label="Email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email" className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400" required />
        <input aria-label="Hasło" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Hasło" className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400" required />
        {error && <div className="text-red-600 dark:text-red-400 text-sm" role="alert">{error}</div>}
        <button disabled={busy} type="submit" className="px-4 py-2 rounded bg-green-600 dark:bg-green-700 text-white disabled:opacity-50 hover:bg-green-700 dark:hover:bg-green-800">Zarejestruj</button>
      </form>
    </main>
  )
}


