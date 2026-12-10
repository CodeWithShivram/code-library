import type { CatalogEntry, CatalogRecord } from '@code-library/shared/catalog';
import { useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router';
import { blankSolution, ProblemFields } from '../components/ProblemFields';
import { PageHeading } from '../components/ui/PageHeading';
import { ProblemTimestamp } from '../components/ui/ProblemTimestamp';
import { errorMessage, useCatalog, useSaveCatalog } from '../lib/admin-api';

const labels = { topic: 'Topics', subtopic: 'Subtopics', problem: 'Problems' };
type Kind = CatalogEntry['kind'];
type Editor = { entry: CatalogEntry; revision: string; currentPath?: string };
const sameId = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const nameOf = (record: CatalogEntry) =>
  record.kind === 'problem' ? record.data.title : record.data.name;

function newEntry(kind: Kind): CatalogEntry {
  const timestamp = new Date().toISOString();
  const base = { id: crypto.randomUUID(), slug: '', createdAt: timestamp, updatedAt: timestamp };
  const taxonomy = { ...base, name: '', description: '', displayOrder: 0 };
  if (kind === 'topic') return { kind, data: taxonomy };
  if (kind === 'subtopic') return { kind, data: { ...taxonomy, topicId: '' } };
  return {
    kind,
    data: {
      ...base,
      title: '',
      topicId: '',
      subtopicId: '',
      difficulty: 'easy',
      tags: [],
      statement: '',
      examples: [{ input: '', output: '' }],
      constraints: [],
      solutions: [blankSolution()],
    },
  };
}

export function CatalogPage({ kind }: { kind: Kind }) {
  const csrf = useOutletContext<string>();
  const catalog = useCatalog();
  const save = useSaveCatalog(csrf);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const records = catalog.data?.records ?? [];
  const topics = records.filter((record) => record.kind === 'topic');
  const subtopics = records.filter((record) => record.kind === 'subtopic');
  const rows = records.filter((record) => record.kind === kind);
  const writable = Boolean(catalog.data?.writable);
  const publish = catalog.data?.source === 'github';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || !writable) return;
    const form = new FormData(event.currentTarget);
    const { currentPath, revision } = editor;
    const timestamp = new Date().toISOString();
    const entry =
      editor.entry.kind === 'problem'
        ? {
            ...editor.entry,
            data: {
              ...editor.entry.data,
              updatedAt: timestamp,
              tags: String(form.get('tags') || '')
                .split(',')
                .map((line) => line.trim())
                .filter(Boolean),
              constraints: String(form.get('constraints') || '')
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(Boolean),
            },
          }
        : ({
            ...editor.entry,
            data: { ...editor.entry.data, updatedAt: timestamp },
          } as CatalogEntry);
    if (publish && !window.confirm(`Publish “${nameOf(entry)}” to GitHub main?`)) return;
    setPending(true);
    setError('');
    try {
      await save({ revision, confirmed: true, changes: [{ action: 'save', currentPath, entry }] });
      setEditor(null);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  }

  async function remove(record: CatalogRecord) {
    const revision = catalog.data?.revision;
    if (
      !revision ||
      !writable ||
      !window.confirm(
        `Delete “${nameOf(record)}” from ${publish ? 'GitHub main' : 'the local catalog'}?`,
      )
    )
      return;
    setPending(true);
    setError('');
    try {
      await save({
        revision,
        confirmed: true,
        changes: [{ action: 'delete', currentPath: record.path }],
      });
      if (editor?.currentPath === record.path) setEditor(null);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  }

  function setEntry(entry: CatalogEntry) {
    if (editor) setEditor({ ...editor, entry });
  }
  const entry = editor?.entry;
  const parent = entry && entry.kind !== 'topic' ? entry.data.topicId : '';

  return (
    <>
      <PageHeading
        title={labels[kind]}
        description={publish ? 'GitHub Markdown catalog' : 'Local Markdown catalog'}
      />
      {catalog.isPending && <p role="status">Loading catalog…</p>}
      {catalog.isError && <p role="alert">{errorMessage(catalog.error)}</p>}
      {catalog.data && !writable && (
        <p role="status" className="mb-4">
          GitHub publishing is disabled.
        </p>
      )}
      {error && (
        <p role="alert" className="card mb-4">
          {error}
        </p>
      )}
      {catalog.data && (
        <button
          type="button"
          className="primary mb-4"
          disabled={!writable || pending}
          onClick={() => {
            setError('');
            setEditor({ entry: newEntry(kind), revision: catalog.data.revision });
          }}
        >
          Add {kind}
        </button>
      )}
      {entry && (
        <form
          key={entry.data.id}
          className="card mb-5 grid gap-4"
          onSubmit={(event) => void submit(event)}
        >
          <h2 className="font-semibold">
            {editor.currentPath ? 'Edit' : 'New'} {kind}
          </h2>
          <fieldset className="grid gap-4" disabled={pending || !writable}>
            {entry.kind === 'problem' ? (
              <label>
                Title
                <input
                  required
                  value={entry.data.title}
                  onChange={(event) =>
                    setEntry({ ...entry, data: { ...entry.data, title: event.target.value } })
                  }
                />
              </label>
            ) : (
              <label>
                Name
                <input
                  required
                  value={entry.data.name}
                  onChange={(event) =>
                    setEntry({
                      ...entry,
                      data: { ...entry.data, name: event.target.value },
                    } as CatalogEntry)
                  }
                />
              </label>
            )}
            <label>
              Slug
              <input
                required
                readOnly={Boolean(editor.currentPath)}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                value={entry.data.slug}
                onChange={(event) =>
                  setEntry({
                    ...entry,
                    data: { ...entry.data, slug: event.target.value },
                  } as CatalogEntry)
                }
              />
            </label>
            {entry.kind !== 'topic' && (
              <label>
                Topic
                <select
                  required
                  value={entry.data.topicId}
                  disabled={entry.kind === 'subtopic' && Boolean(editor.currentPath)}
                  onChange={(event) => {
                    const topicId = event.target.value;
                    setEntry(
                      entry.kind === 'problem'
                        ? { ...entry, data: { ...entry.data, topicId, subtopicId: '' } }
                        : { ...entry, data: { ...entry.data, topicId } },
                    );
                  }}
                >
                  <option value="">Choose a topic</option>
                  {topics.map(({ data }) => (
                    <option key={data.id} value={data.id}>
                      {data.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {entry.kind === 'problem' ? (
              <>
                <label>
                  Subtopic
                  <select
                    required
                    value={entry.data.subtopicId}
                    onChange={(event) =>
                      setEntry({
                        ...entry,
                        data: { ...entry.data, subtopicId: event.target.value },
                      })
                    }
                  >
                    <option value="">Choose a subtopic</option>
                    {subtopics
                      .filter(({ data }) => sameId(data.topicId, parent))
                      .map(({ data }) => (
                        <option key={data.id} value={data.id}>
                          {data.name}
                        </option>
                      ))}
                  </select>
                </label>
                <ProblemFields
                  problem={entry.data}
                  onChange={(data) => setEntry({ kind: 'problem', data })}
                />
              </>
            ) : (
              <>
                <label>
                  Description
                  <textarea
                    required
                    rows={3}
                    value={entry.data.description}
                    onChange={(event) =>
                      setEntry({
                        ...entry,
                        data: { ...entry.data, description: event.target.value },
                      } as CatalogEntry)
                    }
                  />
                </label>
                <label>
                  Display order
                  <input
                    required
                    type="number"
                    min="0"
                    value={entry.data.displayOrder}
                    onChange={(event) =>
                      setEntry({
                        ...entry,
                        data: { ...entry.data, displayOrder: Number(event.target.value) },
                      } as CatalogEntry)
                    }
                  />
                </label>
              </>
            )}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button className="primary" disabled={pending || !writable}>
              {publish ? 'Publish to GitHub' : 'Save locally'}
            </button>
            <button
              type="button"
              className="control"
              disabled={pending}
              onClick={() => {
                setError('');
                setEditor(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {catalog.data && !rows.length && (
        <p className="text-muted">No {labels[kind].toLowerCase()} yet.</p>
      )}
      {rows.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
          {rows.map((record) => (
            <li key={record.path} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div className="min-w-0">
                <p className="font-semibold">{nameOf(record)}</p>
                <p className="break-all text-sm text-muted">{record.path}</p>
                {record.kind === 'problem' && (
                  <ProblemTimestamp
                    timestamp={record.data.importedAt ?? record.data.createdAt}
                    label={record.data.importedAt ? 'Imported' : 'Created'}
                  />
                )}
              </div>
              <div className="flex gap-2">
                <button
                  className="control"
                  disabled={pending}
                  onClick={() => {
                    if (!catalog.data) return;
                    setError('');
                    const { kind, data } = record;
                    setEditor({
                      entry: { kind, data } as CatalogEntry,
                      currentPath: record.path,
                      revision: catalog.data.revision,
                    });
                  }}
                >
                  {writable ? 'Edit' : 'View'}
                </button>
                <button
                  className="control"
                  disabled={!writable || pending}
                  onClick={() => void remove(record)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
