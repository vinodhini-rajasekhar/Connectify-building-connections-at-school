-- Migration: Add user_name column to existing query_embeddings table
-- Run this SQL in your Supabase SQL Editor if you already have the table created
-- This will add the user_name column to an existing table

-- Add user_name column (if it doesn't exist)
ALTER TABLE query_embeddings 
ADD COLUMN IF NOT EXISTS user_name TEXT;

-- Make user_name NOT NULL (if you want to enforce it)
-- Note: If you have existing rows, you'll need to update them first
-- UPDATE query_embeddings SET user_name = 'anonymous' WHERE user_name IS NULL;
-- ALTER TABLE query_embeddings ALTER COLUMN user_name SET NOT NULL;

-- Create index on user_name for faster user-based queries
CREATE INDEX IF NOT EXISTS idx_query_embeddings_user_name 
ON query_embeddings(user_name);

