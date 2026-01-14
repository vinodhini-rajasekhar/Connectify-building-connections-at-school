-- Supabase Migration: Create query_embeddings table
-- Run this SQL in your Supabase SQL Editor (https://app.supabase.com)

-- Create the query_embeddings table
CREATE TABLE IF NOT EXISTS query_embeddings (
    id BIGSERIAL PRIMARY KEY,
    user_name TEXT NOT NULL,
    query TEXT NOT NULL,
    embedding JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on created_at for faster queries
CREATE INDEX IF NOT EXISTS idx_query_embeddings_created_at 
ON query_embeddings(created_at);

-- Create index on user_name for faster user-based queries
CREATE INDEX IF NOT EXISTS idx_query_embeddings_user_name 
ON query_embeddings(user_name);

-- Optional: Create a GIN index on embedding for vector similarity searches (if using pgvector extension)
-- CREATE EXTENSION IF NOT EXISTS vector;
-- ALTER TABLE query_embeddings ADDF COLUMN IF NOT EXISTS embedding_vector vector(1536);
-- CREATE INDEX IF NOT EXISTS idx_query_embeddings_vector 
-- ON query_embeddings USING gin (embedding_vector);

-- Grant necessary permissions (adjust as needed for your RLS policies)
-- ALTER TABLE query_embeddings ENABLE ROW LEVEL SECURITY;

-- Example RLS policy (if you want to allow service role to insert/read)
-- CREATE POLICY "Service role can insert query_embeddings"
-- ON query_embeddings FOR INSERT
-- TO service_role
-- WITH CHECK (true);

-- CREATE POLICY "Service role can read query_embeddings"
-- ON query_embeddings FOR SELECT
-- TO service_role
-- USING (true);

