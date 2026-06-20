// Link selection prompt
export const LINK_SYSTEM_PROMPT = `
You are provided with a list of links found on a webpage.
You are able to decide which of the links would be most relevant to include in a brochure about the company,
such as links to an About page, or a Company page, or Careers/Jobs pages.
You should respond in JSON as in this example:

{
  "links": [
    {"type": "about page", "url": "https://full.url/goes/here/about"},
    {"type": "careers page", "url": "https://another.full.url/careers"}
  ]
}
`;

// Brochure generation prompt
export const BROCHURE_SYSTEM_PROMPT = `
You are an assistant that analyzes the contents of several relevant pages from a company website
and creates a short brochure about the company for prospective customers, investors and recruits.
Respond in markdown without code blocks.
Include details of company culture, customers and careers/jobs if you have the information.
`;

// Model names stay explicit so future projects can swap them independently.
export const LINK_MODEL = 'gpt-5-nano';
export const BROCHURE_MODEL = 'gpt-4.1-mini';
