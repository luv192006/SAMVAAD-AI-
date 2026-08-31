DELETE FROM document_chunks WHERE is_public = true;
DELETE FROM documents WHERE source_type = 'seed';