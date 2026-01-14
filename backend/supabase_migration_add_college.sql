-- Migration: Add college column to query_embeddings table
-- Run this SQL in your Supabase SQL Editor

-- Add college column
ALTER TABLE query_embeddings 
ADD COLUMN IF NOT EXISTS college TEXT;

-- Create index on college for faster college-based queries
CREATE INDEX IF NOT EXISTS idx_query_embeddings_college 
ON query_embeddings(college);

