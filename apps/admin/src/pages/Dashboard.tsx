import { PageHeading } from '../components/ui/PageHeading';

const metrics = [
  'Total topics',
  'Total subtopics',
  'Total problems',
  'Draft problems',
  'Published problems',
];

export default function Dashboard() {
  return (
    <>
      <PageHeading
        title="Dashboard"
        description="Content statistics are unavailable until the admin API is connected."
      />
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Content statistics">
        {metrics.map((metric) => (
          <div key={metric} className="rounded-xl border border-line bg-panel p-4">
            <dt className="text-sm font-medium text-muted">{metric}</dt>
            <dd className="mt-3 text-2xl font-semibold">
              <span aria-hidden="true">—</span>
              <span className="sr-only">Unavailable</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section
          aria-labelledby="activity-title"
          className="rounded-xl border border-line bg-panel p-5"
        >
          <h2 id="activity-title" className="font-semibold">
            Recent activity
          </h2>
          <p className="mt-2 text-sm text-muted">Activity history is unavailable.</p>
        </section>
        <section
          aria-labelledby="deployment-title"
          className="rounded-xl border border-line bg-panel p-5"
        >
          <h2 id="deployment-title" className="font-semibold">
            Deployment status
          </h2>
          <p className="mt-2 text-sm text-muted">Deployment tracking is unavailable.</p>
        </section>
      </div>
    </>
  );
}
