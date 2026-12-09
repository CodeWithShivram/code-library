export function sitePath(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return path ? `${base}/${path}/` : `${base}/`;
}

export const problemPath = (slug: string) => sitePath(`problems/${slug}`);
export const topicPath = (slug: string) => sitePath(`topics/${slug}`);
export const subtopicPath = (topic: string, subtopic: string) =>
  sitePath(`topics/${topic}/${subtopic}`);
