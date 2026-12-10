import {
  MAX_AI_FILE_BYTES,
  MAX_AI_TEXT_BYTES,
  type AiImportRequest,
} from '@code-library/shared/ai-import';

const textExtensions = [
  'txt',
  'md',
  'markdown',
  'js',
  'mjs',
  'cjs',
  'jsx',
  'ts',
  'tsx',
  'py',
  'java',
  'c',
  'h',
  'cpp',
  'cc',
  'hpp',
  'cs',
  'go',
  'rs',
  'sql',
  'kt',
  'kts',
  'rb',
  'php',
  'swift',
  'scala',
  'sh',
];
export const AI_FILE_TYPES = [...textExtensions, 'pdf', 'docx']
  .map((extension) => `.${extension}`)
  .join(',');

async function readDocx(file: File) {
  const { BlobReader, ZipReader } = await import('@zip.js/zip.js');
  const limit = 512 * 1024;
  const reader = new ZipReader(new BlobReader(file), { useWebWorkers: false });
  try {
    for await (const entry of reader.getEntriesGenerator()) {
      if (entry.filename !== 'word/document.xml' || entry.directory) continue;
      if (entry.uncompressedSize > limit) throw new Error('DOCX document XML exceeds 512 KiB.');
      let bytes = 0;
      let xml = '';
      const decoder = new TextDecoder('utf-8', { fatal: true });
      await entry.getData(
        new WritableStream<Uint8Array>({
          write(chunk) {
            bytes += chunk.byteLength;
            if (bytes > limit) throw new Error('DOCX document XML exceeds 512 KiB.');
            xml += decoder.decode(chunk, { stream: true });
          },
        }),
        { checkSignature: true },
      );
      xml += decoder.decode();
      if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Unsupported DOCX XML.');
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      const namespace = doc.documentElement.namespaceURI;
      if (!namespace || !namespace.includes('wordprocessingml') || doc.querySelector('parsererror'))
        throw new Error('The DOCX file does not contain a valid Word document.');
      return Array.from(doc.getElementsByTagNameNS(namespace, 'p'), (paragraph) =>
        Array.from(paragraph.getElementsByTagNameNS(namespace, '*'))
          .map((run) => {
            if (run.localName === 't') return run.textContent;
            if (run.localName === 'tab') return '\t';
            if (run.localName === 'br' || run.localName === 'cr') return '\n';
            return '';
          })
          .join(''),
      ).join('\n');
    }
  } finally {
    await reader.close();
  }
  throw new Error('The DOCX file is missing its document text.');
}

export async function aiInput(
  file: File | undefined,
  pasted: string,
): Promise<AiImportRequest['input']> {
  let text = pasted;
  if (file) {
    if (!file.size || file.size > MAX_AI_FILE_BYTES)
      throw new Error('Choose a nonempty file up to 1 MiB.');
    const extension = file.name.split('.').at(-1)?.toLowerCase() ?? '';
    if (extension === 'pdf') {
      if ((await file.slice(0, 5).text()) !== '%PDF-') throw new Error('Choose a valid PDF file.');
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
        reader.onerror = () => reject(new Error('The PDF file could not be read.'));
        reader.readAsDataURL(file);
      });
      return { kind: 'pdf', data };
    }
    if (extension === 'docx') {
      try {
        text = await readDocx(file);
      } catch {
        throw new Error(
          'The DOCX file could not be read. Try a smaller document or paste its text.',
        );
      }
    } else if (textExtensions.includes(extension)) {
      text = await file.text();
    } else {
      throw new Error('Choose a TXT, Markdown, PDF, DOCX or supported source code file.');
    }
  }
  if (!text.trim()) throw new Error('Paste text or choose a file with readable content.');
  if (new TextEncoder().encode(text).byteLength > MAX_AI_TEXT_BYTES)
    throw new Error('Use up to 64 KiB of pasted or extracted text.');
  return { kind: 'text', text };
}
