import type { Metadata } from "next";
import "@/app/globals.css";
import { Masthead } from "@/components/masthead";

export const metadata: Metadata = {
  title: "Veritas AI",
  description: "AI-native reporting on AI and startup news."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="page-shell">
          <Masthead />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
