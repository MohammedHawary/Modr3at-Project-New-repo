const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const SUPABASE_IN_FILTER_CHUNK_SIZE = 100;

export const isUuid = (id: string) => UUID_PATTERN.test(id);

export const chunkSupabaseInFilterValues = <T>(values: T[]) => {
  const chunks: T[][] = [];
  for (let i = 0; i < values.length; i += SUPABASE_IN_FILTER_CHUNK_SIZE) {
    chunks.push(values.slice(i, i + SUPABASE_IN_FILTER_CHUNK_SIZE));
  }
  return chunks;
};
