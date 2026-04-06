import type { Metadata } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Silkscreen, Space_Grotesk } from "next/font/google";
import "@/app/globals.css";
import { Masthead } from "@/components/masthead";
import { ThemeProvider } from "@/components/theme-provider";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap"
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
  display: "swap"
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-editorial",
  weight: ["500", "600", "700"],
  display: "swap"
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  variable: "--font-pixel",
  weight: ["400", "700"],
  display: "swap"
});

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
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} ${cormorant.variable} ${silkscreen.variable}`}
      >
        <ThemeProvider>
          <div className="page-shell">
            <Masthead />
            <main>{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
