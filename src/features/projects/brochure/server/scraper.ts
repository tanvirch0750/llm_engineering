import * as cheerio from 'cheerio';

// Browser-like headers improve compatibility with simple public sites.
const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/117.0.0.0 Safari/537.36',
};

// Text cleanup keeps prompts compact and close to notebook truncation logic.
function normalizeText(value: string) {
  return value
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Absolute URL conversion lets LLM receive usable links instead of relatives.
function toAbsoluteUrl(baseUrl: string, href: string) {
  if (!href || href.startsWith('#')) {
    return null;
  }

  if (/^(mailto:|tel:|javascript:)/i.test(href)) {
    return null;
  }

  try {
    const resolved = new URL(href, baseUrl);

    if (!['http:', 'https:'].includes(resolved.protocol)) {
      return null;
    }

    return resolved.toString();
  } catch {
    return null;
  }
}

// Shared HTML loader avoids parsing same low-level response handling everywhere.
async function loadDocument(url: string) {
  const response = await fetch(url, {
    headers: REQUEST_HEADERS,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${url}: ${response.status} ${response.statusText}`,
    );
  }

  return cheerio.load(await response.text());
}

// behavior: title + body text, stripped and truncated.
export async function fetchWebsiteContents(url: string) {
  const $ = await loadDocument(url);

  $('script, style, img, input, noscript, svg').remove();

  const title = $('title').first().text().trim() || 'No title found';
  const bodyText = normalizeText($('body').text());

  return `${title}\n\n${bodyText}`.slice(0, 2_000);
}

// Link extraction stays intentionally simple like original project.
export async function fetchWebsiteLinks(url: string) {
  const $ = await loadDocument(url);
  const links = $('a')
    .map((_, element) => toAbsoluteUrl(url, $(element).attr('href') ?? ''))
    .get()
    .filter((link): link is string => Boolean(link));

  return [...new Set(links)];
}
