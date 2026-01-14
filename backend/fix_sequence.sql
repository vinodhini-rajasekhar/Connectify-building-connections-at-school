-- Fix sequence for query_embeddings table
-- This fixes the "duplicate key value violates unique constraint" error
-- Run this in your Supabase SQL Editor

-- Reset the sequence to the maximum ID + 1
SELECT setval(
    'query_embeddings_id_seq',
    COALESCE((SELECT MAX(id) FROM query_embeddings), 0) + 1,
    false
);

-- Verify the fix
SELECT currval('query_embeddings_id_seq') as current_sequence_value;
SELECT MAX(id) as max_id FROM query_embeddings;

