import Link from "next/link";

export function Masthead() {
  return (
    <header className="masthead">
      <div>
        <Link className="brand" href="/">
          Veritas AI
        </Link>
        <p className="tagline">
          Source-backed reporting on AI and startups.
        </p>
      </div>
      <nav className="masthead-nav">
        <Link href="/">Latest</Link>
        <Link href="/about">Method</Link>
      </nav>
    </header>
  );
}
