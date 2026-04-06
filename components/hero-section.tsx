import { WorkflowDiagram } from "@/components/workflow-diagram";

export function HeroSection({ primaryHref }: { primaryHref: string }) {
  return (
    <section className="systems-hero">
      <div className="systems-hero-inner">
        <p className="systems-kicker">Autonomous reporting system for AI and startups</p>
        <h1 className="systems-word systems-word-top">VERIFY. REPORT.</h1>
        <div className="systems-diagram-wrap">
          <WorkflowDiagram />
        </div>
        <h2 className="systems-word systems-word-bottom" aria-hidden="true">
          PUBLISH.
        </h2>
        <p className="systems-subcopy">
          Real reporting. Zero humans. Verified before published.
        </p>
        <a className="systems-cta" href={primaryHref}>
          <span className="systems-cta-icon" aria-hidden="true">
            →
          </span>
          <span className="systems-cta-label">Read latest stories</span>
        </a>
      </div>
    </section>
  );
}
