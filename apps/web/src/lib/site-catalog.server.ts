import { LANGUAGE_LABELS } from '@code-library/shared/constants';
import { root } from 'astro:config/server';
import { getCatalogStats, loadCatalog } from './catalog.server';

export async function getSiteCatalog() {
  const catalog = await loadCatalog(new URL('../../content/', root));
  const topics = catalog.getTopics().map((topic) => ({
    ...topic,
    subtopics: catalog.getSubtopicsByTopic(topic.id),
    problemCount: catalog.getProblemsByTopic(topic.id).length,
  }));
  const subtopics = topics.flatMap((topic) =>
    topic.subtopics.map((subtopic) => ({ topic, subtopic })),
  );
  const bySubtopic = new Map(subtopics.map((entry) => [entry.subtopic.id.toLowerCase(), entry]));
  const problems = catalog.getProblems().map((problem, index) => {
    const parents = bySubtopic.get(problem.subtopicId.toLowerCase());
    if (!parents) throw new Error(`Missing catalog subtopic for ${problem.slug}`);
    return { ...problem, ...parents, number: index + 1 };
  });
  const languages = new Set(
    problems.flatMap((problem) => problem.solutions.map(({ language }) => language)),
  );

  return {
    topics,
    problems,
    stats: getCatalogStats(catalog),
    languages: (Object.keys(LANGUAGE_LABELS) as (keyof typeof LANGUAGE_LABELS)[]).filter(
      (language) => languages.has(language),
    ),
  };
}

export type SiteCatalog = Awaited<ReturnType<typeof getSiteCatalog>>;
export type TopicGroup = SiteCatalog['topics'][number];
export type CatalogProblem = SiteCatalog['problems'][number];
