import { useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router';
import { PageHeading } from '../components/ui/PageHeading';
import { ProblemTimestamp } from '../components/ui/ProblemTimestamp';
import {
  adminRequest,
  errorMessage,
  useCatalog,
  useSaveCatalog,
  type UploadPreview,
} from '../lib/admin-api';

export function UploadPage() {
  const csrf = useOutletContext<string>();
  const catalog = useCatalog();
  const save = useSaveCatalog(csrf);
  const [files, setFiles] = useState<File[]>([]);
  const [preview, setPreview] = useState<UploadPreview | null>(null);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const publish = catalog.data?.source === 'github';

  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setStatus('');
    setPreview(null);
    if (
      !files.length ||
      files.length > 20 ||
      files.some((file) => file.size > 256 * 1024) ||
      files.reduce((sum, file) => sum + file.size, 0) > 2 * 1024 * 1024
    ) {
      setError('Choose up to 20 Markdown files, at most 256 KiB per file and 2 MiB total.');
      return;
    }
    setPending(true);
    try {
      const selected = await Promise.all(
        files.map(async (file) => ({ name: file.name, text: await file.text() })),
      );
      setPreview(
        await adminRequest<UploadPreview>('admin/catalog/preview', csrf, { files: selected }),
      );
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  }

  async function apply() {
    if (
      !preview ||
      !catalog.data?.writable ||
      preview.batchError ||
      preview.results.some(({ error, duplicate, entry }) => error || duplicate || !entry)
    )
      return;
    if (
      !window.confirm(
        `${publish ? 'Publish' : 'Save'} ${preview.results.length} Markdown files${publish ? ' to GitHub main' : ' to the local catalog'}?`,
      )
    )
      return;
    setPending(true);
    setError('');
    try {
      await save({
        revision: preview.revision,
        confirmed: true,
        changes: preview.results.flatMap(({ entry }) => (entry ? [{ action: 'save', entry }] : [])),
      });
      setPreview(null);
      setFiles([]);
      setStatus(publish ? 'Markdown published.' : 'Markdown saved locally.');
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <PageHeading
        title="Upload"
        description="Validate and preview Markdown files before saving them."
      />
      <a className="control mb-4" href="/api/admin/catalog/template" download="sample-problem.md">
        Download sample Markdown
      </a>
      <form className="card grid gap-3" onSubmit={(event) => void review(event)}>
        <label>
          Markdown files
          <input
            type="file"
            accept=".md,text/markdown"
            multiple
            required
            disabled={pending}
            key={status}
            onChange={(event) => {
              setFiles(Array.from(event.target.files ?? []));
              setPreview(null);
              setError('');
            }}
          />
        </label>
        <button className="primary justify-self-start" disabled={pending || !files.length}>
          Preview files
        </button>
      </form>
      {status && (
        <p role="status" className="mt-4">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="card my-4">
          {error}
        </p>
      )}
      {preview && (
        <section className="mt-6 grid gap-4" aria-label="Markdown preview">
          <h2 className="text-lg font-semibold">Preview</h2>
          {preview.batchError && <p role="alert">{preview.batchError}</p>}
          {preview.results.map(({ name, path, entry, error, duplicate, similarTitle }, index) => (
            <article className="card min-w-0" key={`${name}-${index}`}>
              <h3 className="font-semibold break-all">
                {entry ? (entry.kind === 'problem' ? entry.data.title : entry.data.name) : name}
              </h3>
              <p className="text-sm break-all text-muted">{path ?? name}</p>
              {entry?.kind === 'problem' && entry.data.importedAt && (
                <ProblemTimestamp timestamp={entry.data.importedAt} label="Imported" />
              )}
              {error && (
                <p role="alert" className="mt-2">
                  {error}
                </p>
              )}
              {duplicate && (
                <p role="alert" className="mt-2">
                  Duplicate ID or slug. This upload cannot overwrite an existing record.
                </p>
              )}
              {similarTitle && !duplicate && (
                <p role="status" className="mt-2">
                  Another problem has this title. Review it before saving.
                </p>
              )}
              {entry && (
                <div className="mt-3">
                  {entry.kind === 'problem' ? (
                    <>
                      <p className="text-sm">
                        {entry.data.difficulty} · {entry.data.examples.length} examples ·{' '}
                        {entry.data.solutions.length} solutions
                      </p>
                      <pre className="preview-text">{entry.data.statement}</pre>
                      <details className="mt-3">
                        <summary>Examples and solutions</summary>
                        {entry.data.examples.map((example, i) => (
                          <div className="mt-3 text-sm" key={i}>
                            <p>Input</p>
                            <pre className="preview-text">{example.input}</pre>
                            <p className="mt-2">Output</p>
                            <pre className="preview-text">{example.output}</pre>
                          </div>
                        ))}
                        {entry.data.solutions.map((solution) => (
                          <div className="mt-3 text-sm" key={solution.id}>
                            <p>
                              {solution.language} · {solution.timeComplexity} time ·{' '}
                              {solution.spaceComplexity} space
                            </p>
                            <pre className="preview-text">{solution.sourceCode}</pre>
                            {solution.explanation && (
                              <p className="mt-2 whitespace-pre-wrap break-words">
                                {solution.explanation}
                              </p>
                            )}
                          </div>
                        ))}
                      </details>
                    </>
                  ) : (
                    <p>{entry.data.description}</p>
                  )}
                </div>
              )}
            </article>
          ))}
          <button
            className="primary justify-self-start"
            type="button"
            disabled={
              pending ||
              !catalog.data?.writable ||
              Boolean(preview.batchError) ||
              preview.results.some(({ error, duplicate }) => error || duplicate)
            }
            onClick={() => void apply()}
          >
            {publish ? 'Publish files' : 'Save files locally'}
          </button>
        </section>
      )}
    </>
  );
}
