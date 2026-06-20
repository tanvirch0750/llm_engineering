// Shared server types keep scraper, prompts, and route handler aligned.
export type RelevantLink = {
  type: string;
  url: string;
};

export type RelevantLinksResponse = {
  links: RelevantLink[];
};

export type BrochureRequest = {
  companyName: string;
  url: string;
};
