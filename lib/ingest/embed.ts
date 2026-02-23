const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

type ChunkIn = {
  content: string;
  pageStart: number;
  pageEnd: number;
  sectionTitle: string | null;
  meta: Record<string, unknown>;
};

type ChunkOut = ChunkIn & { embedding: number[] };

/**
 * Generate embeddings for chunks via OpenAI API.
 *
 * Batches requests (max 64 per call) for efficiency.
 * Returns raw number[] arrays — the pipeline formats them as pgvector strings
 * before inserting into Supabase.
 */
export async function embedChunks(chunks: ChunkIn[]): Promise<ChunkOut[]> {
  if (!OPENAI_API_KEY) {
    throw new Error(
      "Missing OPENAI_API_KEY in env. Add it to .env.local."
    );
  }

  const batchSize = 64;
  const out: ChunkOut[] = [];

  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);

    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        input: batch.map((b) => b.content),
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`OpenAI embeddings failed: ${res.status} — ${text}`);
    }

    const json = await res.json();
    const vectors = json.data?.map((d: any) => d.embedding) as number[][];

    if (!vectors || vectors.length !== batch.length) {
      throw new Error(
        `Embedding count mismatch: expected ${batch.length}, got ${vectors?.length ?? 0}`
      );
    }

    for (let j = 0; j < batch.length; j++) {
      out.push({
        ...batch[j],
        embedding: vectors[j],
      });
    }
  }

  return out;
}
