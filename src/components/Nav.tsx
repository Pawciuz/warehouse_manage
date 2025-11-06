"use client";
import Link from "next/link";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Nav() {
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated";
  return (
    <nav className="w-full border-b dark:border-gray-700 bg-white/70 dark:bg-gray-900/70 backdrop-blur sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold">
            Magazyn
          </Link>
          <Link href="/inventory" className="text-sm hover:text-blue-600 dark:hover:text-blue-400">
            Wszystkie
          </Link>
          {isAuthed && (
            <Link href="/inventory?mine=1" className="text-sm hover:text-blue-600 dark:hover:text-blue-400">
              Moje
            </Link>
          )}
          {isAuthed && (session?.user as any)?.role === "MANAGER" && (
            <Link href="/manager" className="text-sm hover:text-blue-600 dark:hover:text-blue-400">
              Zarządzanie
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3">
          {isAuthed ? (
            <>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {session?.user?.email}
              </span>
              <button
                onClick={() => signOut()}
                className="px-3 py-1.5 rounded bg-gray-900 dark:bg-gray-700 text-white text-sm hover:bg-gray-800 dark:hover:bg-gray-600"
              >
                Wyloguj
              </button>
            </>
          ) : (
            <>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded border dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Zarejestruj
              </Link>
              <Link
                href="/login"
                className="px-3 py-1.5 rounded bg-blue-600 dark:bg-blue-700 text-white text-sm hover:bg-blue-700 dark:hover:bg-blue-800"
              >
                Zaloguj
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
