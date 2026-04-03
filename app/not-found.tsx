import Link from "next/link";

export default function NotFound() {
  return (
    <div className="prose-page">
      <p className="eyebrow">Not found</p>
      <h1>This report is not available.</h1>
      <p>
        The story may not have cleared the publication threshold, or the requested URL
        no longer maps to a published report.
      </p>
      <p>
        <Link href="/">Return to the latest verified stories.</Link>
      </p>
    </div>
  );
}
