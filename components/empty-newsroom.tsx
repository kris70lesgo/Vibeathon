import { NewsroomStatus } from "@/lib/stories";

export function EmptyNewsroom({ status }: { status?: NewsroomStatus }) {
  return (
    <section className="empty-state">
      <p className="section-label">No published stories</p>
      <h2>The feed is empty right now.</h2>
      <p>
        Veritas AI only publishes after at least two trusted domains align on the
        core event. If nothing is listed here yet, the pipeline is either still
        processing, waiting on configuration, or holding stories below threshold.
      </p>
      {status ? (
        <p>
          Mode: <strong>{status.mode}</strong> | State: <strong>{status.state}</strong>. {status.summary}
        </p>
      ) : null}
    </section>
  );
}
