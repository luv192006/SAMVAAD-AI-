-- Drop old vector function
DROP FUNCTION IF EXISTS public.match_chunks(vector, int, text, uuid);

-- Add generated tsvector column
ALTER TABLE public.document_chunks
  ADD COLUMN IF NOT EXISTS content_tsv tsvector
  GENERATED ALWAYS AS (to_tsvector('english', coalesce(content, ''))) STORED;

CREATE INDEX IF NOT EXISTS document_chunks_tsv_idx
  ON public.document_chunks USING GIN (content_tsv);

-- New search function using full-text search
CREATE OR REPLACE FUNCTION public.match_chunks(
  query_text TEXT,
  match_count INT DEFAULT 6,
  filter_category TEXT DEFAULT NULL,
  requesting_user UUID DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  document_id UUID,
  content TEXT,
  metadata JSONB,
  category TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  q tsquery;
BEGIN
  -- websearch_to_tsquery is forgiving of natural language input
  q := websearch_to_tsquery('english', coalesce(query_text, ''));

  RETURN QUERY
  SELECT c.id, c.document_id, c.content, c.metadata, c.category,
         ts_rank(c.content_tsv, q)::float AS similarity
  FROM public.document_chunks c
  WHERE c.content_tsv @@ q
    AND (c.is_public = true OR c.user_id = requesting_user)
    AND (filter_category IS NULL OR c.category = filter_category)
  ORDER BY similarity DESC
  LIMIT match_count;
END;
$$;