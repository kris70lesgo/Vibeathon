"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function Masthead() {
  return (
    <header className="masthead">
      <div className="masthead-bar">
        <Link className="brand" href="/">
          VERTIAS
        </Link>

        <div className="masthead-actions">
          <ThemeToggle />
          <Link className="nav-button" href="/admin">
            Console
          </Link>
        </div>

        <details className="mobile-nav">
          <summary aria-label="Toggle navigation">
            <span />
            <span />
            <span />
          </summary>
          <div className="mobile-nav-panel">
            <Link className="mobile-nav-button" href="/admin">
              Console
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}
