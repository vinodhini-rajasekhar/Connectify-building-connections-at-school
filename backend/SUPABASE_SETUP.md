# Supabase Setup Instructions

This guide will help you set up Supabase for storing query embeddings.

## Step 1: Create a Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in your project details and wait for the project to be created

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (this is your `SUPABASE_URL`)
   - **service_role** key (this is your `SUPABASE_KEY`)
     - ⚠️ **Important**: Use the `service_role` key, not the `anon` key
     - The service_role key has admin privileges and bypasses Row Level Security

## Step 3: Create the Database Table

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the contents of `supabase_migration.sql`
4. Click **Run** to execute the SQL
5. Verify the table was created by going to **Table Editor** → you should see `query_embeddings`

## Step 4: Configure Environment Variables

1. Create a `.env` file in the `backend` directory (if it doesn't exist)
2. Add the following variables:

```env
# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your_supabase_service_role_key_here
```

3. Replace the placeholder values with your actual credentials

## Step 5: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

## Step 6: Test the Integration

1. Start your backend server:
   ```bash
   uvicorn src.main:app --reload
   ```

2. Test the endpoint:
   ```bash
   curl "http://localhost:8000/api/mean?query=test%20query"
   ```

3. Check your Supabase dashboard → **Table Editor** → `query_embeddings` to see the stored data

## Troubleshooting

### Error: "Supabase credentials not found"
- Make sure your `.env` file exists in the `backend` directory
- Verify that `SUPABASE_URL` and `SUPABASE_KEY` are set correctly
- Restart your backend server after creating/updating the `.env` file

### Error: "relation 'query_embeddings' does not exist"
- Run the SQL migration in Supabase SQL Editor (see Step 3)

### Error: "permission denied"
- Make sure you're using the `service_role` key, not the `anon` key
- Check your Row Level Security (RLS) policies in Supabase

## Security Notes

- ⚠️ **Never commit your `.env` file to version control**
- The `.env` file is already in `.gitignore`
- The `service_role` key has full database access - keep it secure
- For production, consider using environment variables or a secrets manager

