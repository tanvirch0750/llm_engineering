import OpenAI from 'openai';

import {
  BROCHURE_MODEL,
  BROCHURE_SYSTEM_PROMPT,
  LINK_MODEL,
  LINK_SYSTEM_PROMPT,
} from '@/features/projects/brochure/server/prompts';
import {
  fetchWebsiteContents,
  fetchWebsiteLinks,
} from '@/features/projects/brochure/server/scraper';
import type {
  BrochureRequest,
  RelevantLink,
  RelevantLinksResponse,
} from '@/features/projects/brochure/server/types';

// Server-only client keeps API key off browser.
function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('Missing OPENAI_API_KEY in root .env file.');
  }

  return new OpenAI({ apiKey });
}

// Link-picking user prompt follows notebook prompt structure closely.
async function getLinksUserPrompt(url: string) {
  const links = await fetchWebsiteLinks(url);

  return `
Here is the list of links on the website ${url} -
Please decide which of these are relevant web links for a brochure about the company,
respond with the full https URL in JSON format.
Do not include Terms of Service, Privacy, email links.

Links (some might be relative links):

${links.join('\n')}
`.trim();
}

// Basic sanitizing protects downstream scraping from malformed model output.
function sanitizeRelevantLinks(payload: RelevantLinksResponse) {
  return payload.links
    .filter((link): link is RelevantLink => Boolean(link?.type && link?.url))
    .slice(0, 6);
}

// First LLM call selects highest-value pages for brochure context.
async function selectRelevantLinks(url: string) {
  const openai = getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: LINK_MODEL,
    messages: [
      { role: 'system', content: LINK_SYSTEM_PROMPT },
      { role: 'user', content: await getLinksUserPrompt(url) },
    ],
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error('Model returned empty link selection response.');
  }

  const parsed = JSON.parse(content) as RelevantLinksResponse;

  return sanitizeRelevantLinks(parsed);
}

// This assembles landing page plus selected supporting pages
async function fetchPageAndRelevantLinks(url: string) {
  const landingPage = await fetchWebsiteContents(url);
  const relevantLinks = await selectRelevantLinks(url);
  let result = `## Landing Page:\n\n${landingPage}\n## Relevant Links:\n`;

  for (const link of relevantLinks) {
    const content = await fetchWebsiteContents(link.url);
    result += `\n\n### Link: ${link.type}\n${content}`;
  }

  return result;
}

// Final brochure prompt truncates scraped context like original notebook.
async function getBrochureUserPrompt({ companyName, url }: BrochureRequest) {
  const prompt = `
You are looking at a company called: ${companyName}
Here are the contents of its landing page and other relevant pages;
use this information to build a short brochure of the company in markdown without code blocks.

${await fetchPageAndRelevantLinks(url)}
`;

  return prompt.slice(0, 5_000);
}

// Public stream function powers route handler and mirrors notebook streaming finale.
export async function streamBrochure(request: BrochureRequest) {
  const openai = getOpenAIClient();
  const userPrompt = await getBrochureUserPrompt(request);

  return openai.chat.completions.create({
    model: BROCHURE_MODEL,
    messages: [
      { role: 'system', content: BROCHURE_SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    stream: true,
  });
}
