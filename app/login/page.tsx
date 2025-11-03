"use client";
import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });
    console.log(res);
    if (res?.error) {
      setError("Błędne dane logowania");
      return;
    }
    router.push("/");
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm p-6 border rounded flex flex-col gap-4"
      >
        <h1 className="text-xl font-semibold">Logowanie</h1>
        <input
          aria-label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="border rounded px-3 py-2"
          required
        />
        <input
          aria-label="Hasło"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Hasło"
          className="border rounded px-3 py-2"
          required
        />
        {error && (
          <div className="text-red-600 text-sm" role="alert">
            {error}
          </div>
        )}
        <button
          type="submit"
          className="px-4 py-2 rounded bg-blue-600 text-white"
        >
          Zaloguj
        </button>
      </form>
    </main>
  );
}
