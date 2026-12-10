import { DIFFICULTIES, LANGUAGE_LABELS } from '@code-library/shared/constants';
import type { PublishedProblem, Solution } from '@code-library/shared/content';

export function blankSolution(): Solution {
  return {
    id: crypto.randomUUID(),
    language: 'javascript',
    sourceCode: '',
    explanation: '',
    timeComplexity: '',
    spaceComplexity: '',
  };
}

type Props = {
  problem: PublishedProblem;
  onChange(next: PublishedProblem): void;
  editListsOnChange?: boolean;
};

export function ProblemFields({ problem, onChange, editListsOnChange }: Props) {
  function change<K extends keyof PublishedProblem>(key: K, value: PublishedProblem[K]) {
    onChange({ ...problem, [key]: value });
  }

  function editSolution(index: number, patch: Partial<Solution>) {
    change(
      'solutions',
      problem.solutions.map((solution, position) =>
        position === index ? { ...solution, ...patch } : solution,
      ),
    );
  }

  return (
    <>
      <label>
        Difficulty
        <select
          value={problem.difficulty}
          onChange={(event) =>
            change('difficulty', event.target.value as PublishedProblem['difficulty'])
          }
        >
          {DIFFICULTIES.map((difficulty) => (
            <option key={difficulty}>{difficulty}</option>
          ))}
        </select>
      </label>
      <label>
        Tags (comma-separated)
        <input
          name="tags"
          defaultValue={problem.tags.join(', ')}
          onChange={
            editListsOnChange
              ? (event) =>
                  change(
                    'tags',
                    event.target.value
                      .split(',')
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  )
              : undefined
          }
        />
      </label>
      <label>
        Problem statement (Markdown)
        <textarea
          rows={7}
          required
          value={problem.statement}
          onChange={(event) => change('statement', event.target.value)}
        />
      </label>
      <label>
        Constraints (one per line)
        <textarea
          name="constraints"
          rows={4}
          required
          defaultValue={problem.constraints.join('\n')}
          onChange={
            editListsOnChange
              ? (event) =>
                  change(
                    'constraints',
                    event.target.value
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean),
                  )
              : undefined
          }
        />
      </label>
      <fieldset className="grid gap-3">
        <legend className="font-semibold">Examples</legend>
        {problem.examples.map((example, index) => (
          <div key={index} className="card grid gap-3">
            {(['input', 'output', 'explanation'] as const).map((field) => (
              <label key={field}>
                {field[0].toUpperCase() + field.slice(1)}
                <textarea
                  rows={2}
                  value={example[field] ?? ''}
                  onChange={(event) => {
                    const value = event.target.value;
                    change(
                      'examples',
                      problem.examples.map((item, i) =>
                        i !== index
                          ? item
                          : {
                              ...item,
                              [field]: field === 'explanation' && !value.trim() ? undefined : value,
                            },
                      ),
                    );
                  }}
                />
              </label>
            ))}
            <button
              type="button"
              className="control justify-self-start"
              disabled={problem.examples.length === 1}
              onClick={() =>
                change(
                  'examples',
                  problem.examples.filter((_, i) => i !== index),
                )
              }
            >
              Remove example
            </button>
          </div>
        ))}
        <button
          type="button"
          className="control justify-self-start"
          disabled={problem.examples.length >= 20}
          onClick={() => change('examples', [...problem.examples, { input: '', output: '' }])}
        >
          Add example
        </button>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="font-semibold">Solutions</legend>
        {problem.solutions.map((solution, index) => (
          <div key={solution.id} className="card grid gap-3">
            <label>
              Language
              <select
                value={solution.language}
                onChange={(event) =>
                  editSolution(index, { language: event.target.value as Solution['language'] })
                }
              >
                {Object.entries(LANGUAGE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Source code
              <textarea
                className="font-mono"
                rows={8}
                spellCheck={false}
                required
                value={solution.sourceCode}
                onChange={(event) => editSolution(index, { sourceCode: event.target.value })}
              />
            </label>
            <label>
              Solution explanation (Markdown)
              <textarea
                rows={3}
                value={solution.explanation ?? ''}
                onChange={(event) =>
                  editSolution(index, { explanation: event.target.value || undefined })
                }
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                Time complexity
                <input
                  required
                  value={solution.timeComplexity}
                  onChange={(event) => editSolution(index, { timeComplexity: event.target.value })}
                />
              </label>
              <label>
                Space complexity
                <input
                  required
                  value={solution.spaceComplexity}
                  onChange={(event) => editSolution(index, { spaceComplexity: event.target.value })}
                />
              </label>
            </div>
            <button
              type="button"
              className="control justify-self-start"
              disabled={problem.solutions.length === 1}
              onClick={() =>
                change(
                  'solutions',
                  problem.solutions.filter(({ id }) => id !== solution.id),
                )
              }
            >
              Remove solution
            </button>
          </div>
        ))}
        <button
          type="button"
          className="control justify-self-start"
          disabled={problem.solutions.length >= Object.keys(LANGUAGE_LABELS).length}
          onClick={() => {
            const available = (Object.keys(LANGUAGE_LABELS) as Solution['language'][]).find(
              (language) => !problem.solutions.some((solution) => solution.language === language),
            );
            if (available)
              change('solutions', [
                ...problem.solutions,
                { ...blankSolution(), language: available },
              ]);
          }}
        >
          Add solution
        </button>
      </fieldset>
    </>
  );
}
