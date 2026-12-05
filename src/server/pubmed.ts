import "server-only";
import type { PubMedCitation } from "@/types/microbiome";

/**
 * Fetches live peer-reviewed study citations from NCBI PubMed E-utilities (free, no key needed).
 */
export async function fetchPubMedCitations(
  query: string,
  maxResults = 3
): Promise<PubMedCitation[]> {
  try {
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
      query
    )}&retmax=${maxResults}&sort=relevance&retmode=json`;

    const searchRes = await fetch(searchUrl, {
      signal: AbortSignal.timeout(6000),
    });
    if (!searchRes.ok) return [];

    const searchJson = (await searchRes.json()) as {
      esearchresult?: { idlist?: string[] };
    };
    const ids = searchJson.esearchresult?.idlist ?? [];
    if (ids.length === 0) return [];

    const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(
      ","
    )}&retmode=json`;
    const summaryRes = await fetch(summaryUrl, {
      signal: AbortSignal.timeout(6000),
    });
    if (!summaryRes.ok) return [];

    const summaryJson = (await summaryRes.json()) as {
      result?: Record<
        string,
        {
          title?: string;
          fulljournalname?: string;
          source?: string;
          pubdate?: string;
        }
      >;
    };

    const citations: PubMedCitation[] = [];
    for (const pmid of ids) {
      const item = summaryJson.result?.[pmid];
      if (!item?.title) continue;
      citations.push({
        pmid,
        title: item.title,
        journal: item.fulljournalname || item.source || "PubMed",
        pubDate: item.pubdate || "",
        url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
      });
    }
    return citations;
  } catch {
    return [];
  }
}
