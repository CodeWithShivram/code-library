import {
  AI_IMPORT_MODES,
  DEFAULT_AI_LANGUAGES,
  type AiImportRequest,
  type AiImportResult,
} from '@code-library/shared/ai-import';
import { writeCatalogMarkdown, type CatalogEntry } from '@code-library/shared/catalog';
import { LANGUAGE_LABELS } from '@code-library/shared/constants';
import type { PublishedProblem, Solution, Subtopic, Topic } from '@code-library/shared/content';
import { useState, type FormEvent } from 'react';
import { useOutletContext } from 'react-router';
import { ProblemFields } from '../components/ProblemFields';
import { PageHeading } from '../components/ui/PageHeading';
import { ProblemTimestamp } from '../components/ui/ProblemTimestamp';
import {
  adminRequest,
  errorMessage,
  useCatalog,
  useSaveCatalog,
  type UploadPreview,
} from '../lib/admin-api';
import { AI_FILE_TYPES, aiInput } from '../lib/ai-file';

function TaxonomyFields({
  item,
  onChange,
}: {
  item: Topic | Subtopic;
  onChange(patch: Pick<Topic, 'name' | 'slug' | 'description'>): void;
}) {
  return (
    <fieldset className="card grid gap-3">
      <legend>AI-suggested {'topicId' in item ? 'subtopic' : 'topic'}</legend>
      <label>
        Name
        <input
          value={item.name}
          onChange={(event) => onChange({ ...item, name: event.target.value })}
        />
      </label>
      <label>
        Slug
        <input
          value={item.slug}
          onChange={(event) => onChange({ ...item, slug: event.target.value })}
        />
      </label>
      <label>
        Description
        <textarea
          rows={2}
          value={item.description}
          onChange={(event) => onChange({ ...item, description: event.target.value })}
        />
      </label>
    </fieldset>
  );
}

export function AiImportPage() {
  const csrf = useOutletContext<string>();
  const catalog = useCatalog();
  const save = useSaveCatalog(csrf);
  const [mode, setMode] = useState<AiImportRequest['mode']>('both');
  const [languages, setLanguages] = useState<Solution['language'][]>([...DEFAULT_AI_LANGUAGES]);
  const [file, setFile] = useState<File>();
  const [text, setText] = useState('');
  const [drafts, setDrafts] = useState<AiImportResult>();
  const [preview, setPreview] = useState<UploadPreview>();
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const publish = catalog.data?.source === 'github';
  const topics = [
    ...(catalog.data?.records.flatMap((entry) => (entry.kind === 'topic' ? [entry.data] : [])) ??
      []),
    ...(drafts?.topics ?? []),
  ];
  const subtopics = [
    ...(catalog.data?.records.flatMap((entry) => (entry.kind === 'subtopic' ? [entry.data] : [])) ??
      []),
    ...(drafts?.subtopics ?? []),
  ];
  const usedTopics =
    drafts?.topics.filter(({ id }) =>
      drafts.problems.some(({ problem }) => problem.topicId === id),
    ) ?? [];
  const usedSubtopics =
    drafts?.subtopics.filter(({ id }) =>
      drafts.problems.some(({ problem }) => problem.subtopicId === id),
    ) ?? [];
  const blocked =
    !preview?.results.length ||
    preview.batchError ||
    preview.results.some(({ entry, error, duplicate }) => !entry || Boolean(error) || duplicate);

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (drafts?.problems.length && !window.confirm('Replace the current import drafts?')) return;
    setPending('Generating drafts…');
    setError('');
    setStatus('');
    try {
      const input = await aiInput(file, text);
      setDrafts(
        await adminRequest<AiImportResult>('admin/catalog/import-ai', csrf, {
          mode,
          languages,
          input,
        }),
      );
      setPreview(undefined);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending('');
    }
  }

  function editProblem(problem: PublishedProblem) {
    setPreview(undefined);
    setDrafts(
      (current) =>
        current && {
          ...current,
          problems: current.problems.map((draft) =>
            draft.problem.id === problem.id ? { ...draft, problem } : draft,
          ),
        },
    );
  }

  async function review() {
    if (!drafts?.problems.length) return;
    setPreview(undefined);
    setError('');
    setPending('Checking catalog preview…');
    try {
      const entries: CatalogEntry[] = [
        ...usedTopics.map((data): CatalogEntry => ({ kind: 'topic', data })),
        ...usedSubtopics.map((data): CatalogEntry => ({ kind: 'subtopic', data })),
        ...drafts.problems.map(({ problem }): CatalogEntry => ({ kind: 'problem', data: problem })),
      ];
      const files = entries.map((entry) => ({
        name: `${entry.data.slug}.md`,
        text: writeCatalogMarkdown(entry),
      }));
      setPreview(await adminRequest<UploadPreview>('admin/catalog/preview', csrf, { files }));
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending('');
    }
  }

  async function apply() {
    if (!preview || blocked || !catalog.data?.writable) return;
    if (
      !window.confirm(
        `${publish ? 'Publish' : 'Save'} ${preview.results.length} reviewed Markdown files ${publish ? 'to GitHub main' : 'locally'}?`,
      )
    )
      return;
    setPending(publish ? 'Publishing…' : 'Saving locally…');
    setError('');
    try {
      await save({
        revision: preview.revision,
        confirmed: true,
        changes: preview.results.flatMap(({ entry }) => (entry ? [{ action: 'save', entry }] : [])),
      });
      setDrafts(undefined);
      setPreview(undefined);
      setStatus(publish ? 'Reviewed files published.' : 'Reviewed files saved locally.');
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending('');
    }
  }

  return (
    <>
      <PageHeading
        title="Import with AI"
        description="Create editable problem drafts from text or a file."
      />
      <form className="card" onSubmit={(event) => void generate(event)}>
        <fieldset className="grid gap-3" disabled={Boolean(pending)}>
          <label>
            Source file
            <input
              type="file"
              accept={AI_FILE_TYPES}
              onChange={(event) => setFile(event.target.files?.[0])}
            />
          </label>
          <p className="text-sm text-muted">
            TXT, Markdown, PDF, DOCX and common source code files. Up to 1 MiB per file, 64 KiB of
            text and five problems.
          </p>
          <label>
            Or paste text
            <textarea
              rows={6}
              maxLength={65_536}
              disabled={Boolean(file)}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </label>
          <label>
            What to extract
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value as AiImportRequest['mode'])}
            >
              {Object.entries(AI_IMPORT_MODES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="flex flex-wrap gap-x-4 gap-y-2">
            <legend>Solution languages</legend>
            {(Object.keys(LANGUAGE_LABELS) as Solution['language'][]).map((language) => (
              <label className="flex items-center gap-2" key={language}>
                <input
                  className="w-auto"
                  type="checkbox"
                  checked={languages.includes(language)}
                  onChange={(event) =>
                    setLanguages(
                      event.target.checked
                        ? [...languages, language]
                        : languages.filter((item) => item !== language),
                    )
                  }
                />
                {LANGUAGE_LABELS[language]}
              </label>
            ))}
          </fieldset>
          <p className="text-sm text-muted">
            Source material is sent to Google Gemini. Use content you are comfortable sharing.
          </p>
          <button
            className="primary justify-self-start"
            disabled={!languages.length || (!file && !text.trim())}
          >
            Generate drafts
          </button>
        </fieldset>
      </form>
      {pending && (
        <p className="mt-4" role="status">
          {pending}
        </p>
      )}
      {status && (
        <p className="mt-4" role="status">
          {status}
        </p>
      )}
      {error && (
        <p className="card my-4" role="alert">
          {error}
        </p>
      )}
      {drafts?.problems.length ? (
        <fieldset className="mt-6 grid gap-4" disabled={Boolean(pending)}>
          <legend className="text-lg font-semibold">Review drafts</legend>
          <p className="text-sm text-muted">
            Source labels describe the original import. Review generated details, examples and code
            before publishing.
          </p>
          {usedTopics.map((item) => (
            <TaxonomyFields
              key={item.id}
              item={item}
              onChange={(patch) => {
                setPreview(undefined);
                setDrafts({
                  ...drafts,
                  topics: drafts.topics.map((topic) =>
                    topic.id === item.id ? { ...topic, ...patch } : topic,
                  ),
                });
              }}
            />
          ))}
          {usedSubtopics.map((item) => (
            <TaxonomyFields
              key={item.id}
              item={item}
              onChange={(patch) => {
                setPreview(undefined);
                setDrafts({
                  ...drafts,
                  subtopics: drafts.subtopics.map((subtopic) =>
                    subtopic.id === item.id ? { ...subtopic, ...patch } : subtopic,
                  ),
                });
              }}
            />
          ))}
          {drafts.problems.map(({ problem, sourceFields, sourceLanguages }, index) => (
            <details className="card min-w-0" key={problem.id} open={index === 0}>
              <summary className="font-semibold break-words">
                {problem.title || 'Untitled draft'}
              </summary>
              <div className="mt-4 grid gap-3">
                <ProblemTimestamp timestamp={problem.createdAt} label="Draft created" />
                <p className="text-sm">
                  Source-derived per import:{' '}
                  {[
                    ...sourceFields,
                    ...sourceLanguages.map((language) => `${LANGUAGE_LABELS[language]} code`),
                  ].join(', ') || 'None'}
                  .
                </p>
                <p className="text-sm text-muted">
                  AI-generated or inferred: all other fields, code and explanations.
                </p>
                <label>
                  Title
                  <input
                    value={problem.title}
                    onChange={(event) => editProblem({ ...problem, title: event.target.value })}
                  />
                </label>
                <label>
                  Slug
                  <input
                    value={problem.slug}
                    onChange={(event) => editProblem({ ...problem, slug: event.target.value })}
                  />
                </label>
                <label>
                  Topic
                  <select
                    value={problem.topicId}
                    onChange={(event) =>
                      editProblem({ ...problem, topicId: event.target.value, subtopicId: '' })
                    }
                  >
                    {topics.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Subtopic
                  <select
                    value={problem.subtopicId}
                    onChange={(event) =>
                      editProblem({ ...problem, subtopicId: event.target.value })
                    }
                  >
                    <option value="">Choose a subtopic</option>
                    {subtopics
                      .filter(
                        ({ topicId }) => topicId.toLowerCase() === problem.topicId.toLowerCase(),
                      )
                      .map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                  </select>
                </label>
                <ProblemFields problem={problem} onChange={editProblem} editListsOnChange />
                <button
                  type="button"
                  className="control justify-self-start"
                  onClick={() => {
                    setPreview(undefined);
                    setDrafts({
                      ...drafts,
                      problems: drafts.problems.filter((entry) => entry.problem.id !== problem.id),
                    });
                  }}
                >
                  Remove draft
                </button>
              </div>
            </details>
          ))}
          <button
            className="primary justify-self-start"
            type="button"
            onClick={() => void review()}
          >
            Preview catalog changes
          </button>
          {preview && (
            <section className="card grid gap-3" aria-label="Catalog preview">
              <h2 className="font-semibold">Catalog preview</h2>
              {preview.batchError && <p role="alert">{preview.batchError}</p>}
              <ul className="grid gap-2">
                {preview.results.map(
                  ({ path, name, entry, error, duplicate, similarTitle }, index) => (
                    <li className="break-all" key={`${name}-${index}`}>
                      {path ?? name}
                      {entry?.kind === 'problem' && entry.data.importedAt && (
                        <ProblemTimestamp timestamp={entry.data.importedAt} label="Imported" />
                      )}
                      {error && <p role="alert">{error}</p>}
                      {duplicate && (
                        <p role="alert">Duplicate ID or slug. Change the draft or remove it.</p>
                      )}
                      {similarTitle && !duplicate && (
                        <p role="status">
                          Another problem has this title. Review it before saving.
                        </p>
                      )}
                    </li>
                  ),
                )}
              </ul>
              <button
                className="primary justify-self-start"
                type="button"
                disabled={Boolean(blocked) || !catalog.data?.writable}
                onClick={() => void apply()}
              >
                {publish ? 'Publish reviewed files' : 'Save reviewed files locally'}
              </button>
            </section>
          )}
        </fieldset>
      ) : null}
    </>
  );
}
