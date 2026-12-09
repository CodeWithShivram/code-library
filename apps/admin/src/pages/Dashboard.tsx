import { PageHeading } from '../components/ui/PageHeading';
import { errorMessage, useCatalog } from '../lib/admin-api';

export default function Dashboard() {
  const catalog = useCatalog();
  const records = catalog.data?.records;
  const problems = records?.filter((record) => record.kind === 'problem');
  const counts = records &&
    problems && [
      ['Topics', records.filter(({ kind }) => kind === 'topic').length],
      ['Subtopics', records.filter(({ kind }) => kind === 'subtopic').length],
      ['Problems', problems.length],
      ['Solutions', problems.reduce((sum, problem) => sum + problem.data.solutions.length, 0)],
    ];
  return (
    <>
      <PageHeading
        title="Dashboard"
        description={
          catalog.data?.source === 'github' ? 'GitHub Markdown catalog' : 'Local Markdown catalog'
        }
      />
      {catalog.isPending && <p role="status">Loading catalog…</p>}
      {catalog.isError && <p role="alert">{errorMessage(catalog.error)}</p>}
      {catalog.data?.source === 'github' && !catalog.data.writable && (
        <p role="status">GitHub publishing is disabled. You can browse the catalog.</p>
      )}
      {counts && (
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {counts.map(([label, count]) => (
            <div key={label} className="card">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 text-2xl font-semibold">{count}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}
