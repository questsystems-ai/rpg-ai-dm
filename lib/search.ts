import { supabaseAdmin } from "@/lib/supabaseAdmin";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

export type SearchResult = {
  id: number;
  doc_id: string;
  content: string;
  section_title: string | null;
  page_start: number;
  page_end: number;
  similarity: number;
};

/**
 * Embed a query string and search for matching chunks.
 * Optionally scope to specific document IDs.
 */
export async function searchChunks(
  query: string,
  opts: {
    docIds?: string[];
    matchCount?: number;
    threshold?: number;
  } = {}
): Promise<SearchResult[]> {
  const { docIds, matchCount = 8, threshold = 0.1 } = opts;

  if (!OPENAI_API_KEY) throw new Error("Missing OPENAI_API_KEY");

  // 1. Embed the query
  const embedRes = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: MODEL, input: query }),
  });

  if (!embedRes.ok) {
    throw new Error(`Embedding failed: ${embedRes.status}`);
  }

  const embedJson = await embedRes.json();
  const embedding = embedJson.data?.[0]?.embedding as number[];

  if (!embedding) throw new Error("No embedding returned");

  // 2. Format as pgvector string
  const vecStr = `[${embedding.join(",")}]`;

  // 3. Call the appropriate Supabase function
  if (docIds && docIds.length > 0) {
    const { data, error } = await supabaseAdmin.rpc("match_chunks_for_docs", {
      query_embedding: vecStr,
      doc_ids: docIds,
      match_count: matchCount,
      match_threshold: threshold,
    });

    if (error) throw new Error(`Search failed: ${error.message}`);
    return (data || []) as SearchResult[];
  } else {
    const { data, error } = await supabaseAdmin.rpc("match_chunks", {
      query_embedding: vecStr,
      match_count: matchCount,
      match_threshold: threshold,
    });

    if (error) throw new Error(`Search failed: ${error.message}`);
    return (data || []) as SearchResult[];
  }
}
