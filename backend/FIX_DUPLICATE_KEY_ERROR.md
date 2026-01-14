# Fix: Duplicate Key Error

## Problem
You're getting this error:
```
Error processing query: {'message': 'duplicate key value violates unique constraint "query_embeddings_pkey"', 'code': '23505'}
```

This happens when the database sequence for the `id` column is out of sync with the actual data.

## Solution

### Step 1: Run the SQL Fix

1. Go to your Supabase Dashboard: https://app.supabase.com
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste the contents of `fix_sequence.sql`
5. Click **Run**

This will reset the sequence to the correct value.

### Step 2: Verify the Fix

After running the SQL, you should see output showing:
- Current sequence value
- Maximum ID in the table

The sequence should be set to `max_id + 1`.

### Alternative: Quick Fix SQL

If you prefer, you can run this single command:

```sql
SELECT setval(
    'query_embeddings_id_seq',
    COALESCE((SELECT MAX(id) FROM query_embeddings), 0) + 1,
    false
);
```

### Step 3: Test

Try submitting a query again. The error should be resolved!

## Why This Happens

This error occurs when:
- Data was inserted manually with specific IDs
- The sequence wasn't properly initialized
- Data was imported from another database

The sequence needs to be synchronized with the actual maximum ID in the table.

## Prevention

The backend code has been updated to not specify the `id` or `created_at` fields, letting the database handle them automatically. This prevents future sequence issues.

