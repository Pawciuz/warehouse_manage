import "./globals.css";
import type { Metadata } from "next";
import SessionProviderWrapper from "../src/components/SessionProviderWrapper";
import Nav from "../src/components/Nav";

export const metadata: Metadata = {
  title: "Magazyn komputerowy",
  description: "Zarządzanie magazynem komputerowym",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className="min-h-screen bg-white text-gray-900">
        <SessionProviderWrapper>
          <Nav />
          {children}
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
