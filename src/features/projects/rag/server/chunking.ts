import { createHash } from 'node:crypto';

export type SourceDocument = {
  source: string;
  category: string;
  title: string;
  content: string;
  checksum: string;
};
export type RawChunk = { index: number; heading: string; content: string };

export function checksum(content: string) {
  return createHash('sha256').update(content).digest('hex');
}

export function titleFromMarkdown(content: string, fallback: string) {
  return (
    content.match(/^#\s+(.+)$/m)?.[1]?.trim() || fallback.replace(/\.md$/i, '')
  );
}

export function chunkMarkdown(
  content: string,
  targetCharacters = 3000,
  overlapCharacters = 350,
): RawChunk[] {
  const sections = content
    .split(/(?=^#{1,4}\s+)/m)
    .filter((part) => part.trim());
  const chunks: RawChunk[] = [];
  let previousTail = '';

  for (const section of sections) {
    const heading =
      section.match(/^#{1,4}\s+(.+)$/m)?.[1]?.trim() || 'Overview';
    const paragraphs = section.split(/\n\s*\n/).filter(Boolean);
    let current = previousTail;
    for (const paragraph of paragraphs) {
      if (current && current.length + paragraph.length > targetCharacters) {
        chunks.push({ index: chunks.length, heading, content: current.trim() });
        previousTail = current.slice(-overlapCharacters);
        current = `${previousTail}\n\n${paragraph}`;
      } else current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
    if (current.trim()) {
      chunks.push({ index: chunks.length, heading, content: current.trim() });
      previousTail = current.slice(-overlapCharacters);
    }
  }
  return chunks;
}
