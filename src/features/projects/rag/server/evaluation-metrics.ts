import type { RetrievedContext } from '../types';

function dcg(relevances: number[], k: number) {
  return relevances
    .slice(0, k)
    .reduce(
      (total, relevance, index) => total + relevance / Math.log2(index + 2),
      0,
    );
}

function reciprocalRank(keyword: string, documents: string[]) {
  const rank = documents.findIndex((document) => document.includes(keyword));
  return rank >= 0 ? 1 / (rank + 1) : 0;
}

function keywordNdcg(keyword: string, documents: string[], k: number) {
  const relevances = documents
    .slice(0, k)
    .map((document) => (document.includes(keyword) ? 1 : 0));
  const idealRelevances = [...relevances].sort((left, right) => right - left);
  const idealDcg = dcg(idealRelevances, k);
  return idealDcg > 0 ? dcg(relevances, k) / idealDcg : 0;
}

export function retrievalMetrics(
  contexts: RetrievedContext[],
  keywords: string[],
  k = 10,
) {
  const documents = contexts.map((context) => context.content.toLowerCase());
  const normalizedKeywords = keywords.map((keyword) => keyword.toLowerCase());
  const reciprocalRanks = normalizedKeywords.map((keyword) =>
    reciprocalRank(keyword, documents),
  );
  const ndcgScores = normalizedKeywords.map((keyword) =>
    keywordNdcg(keyword, documents, k),
  );
  const divisor = Math.max(normalizedKeywords.length, 1);

  return {
    mrr: reciprocalRanks.reduce((total, score) => total + score, 0) / divisor,
    ndcg: ndcgScores.reduce((total, score) => total + score, 0) / divisor,
    keywordCoverage:
      (reciprocalRanks.filter((score) => score > 0).length / divisor) * 100,
  };
}
