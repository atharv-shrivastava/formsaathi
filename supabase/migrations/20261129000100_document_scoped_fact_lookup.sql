-- Speed up document-specific extracted-fact lookups in the workspace.
-- Row-level security remains the ownership boundary for every query.
create index if not exists extracted_facts_document_review_created_idx
  on public.extracted_facts (document_id, review_status, created_at desc);
