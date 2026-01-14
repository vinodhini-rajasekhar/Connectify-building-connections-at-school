"""
Supabase client configuration and helper functions
"""
import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

# Supabase configuration from environment variables
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")  # Use service_role key for backend operations

# Initialize Supabase client
_supabase_client: Client = None

def get_supabase_client() -> Client:
    """Get or create Supabase client instance"""
    global _supabase_client
    
    if _supabase_client is None:
        if not SUPABASE_URL or not SUPABASE_KEY:
            raise ValueError(
                "Supabase credentials not found. Please set SUPABASE_URL and SUPABASE_KEY environment variables."
            )
        _supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    return _supabase_client

def create_query_embeddings_table():
    """
    Create the query_embeddings table in Supabase if it doesn't exist.
    This should be run once via Supabase SQL editor or migrations.
    
    SQL to run in Supabase SQL Editor:
    
    CREATE TABLE IF NOT EXISTS query_embeddings (
        id BIGSERIAL PRIMARY KEY,
        query TEXT NOT NULL,
        embedding JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
    
    CREATE INDEX IF NOT EXISTS idx_query_embeddings_created_at ON query_embeddings(created_at);
    """
    pass  # Table creation should be done via Supabase dashboard or migrations

