import Link from "next/link";
import { auth } from "../src/auth/config";

export default async function Home() {
  const session = await auth();
  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-10">
      <h1 className="text-3xl font-semibold">Magazyn komputerowy</h1>
      {!session && (
        <Link
          href="/login"
          className="px-4 py-2 rounded bg-blue-600 text-white"
        >
          Zaloguj
        </Link>
      )}
      {session && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-lg">Witaj {session.user?.name}</p>
          <Link
            href="/inventory"
            className="px-4 py-2 rounded bg-green-600 text-white"
          >
            Stan magazynu
          </Link>
        </div>
      )}
    </main>
  );
}
