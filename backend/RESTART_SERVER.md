# How to Restart Your Backend Server

## Quick Restart (if server is running with --reload)

If your server is running with the `--reload` flag, it should automatically detect code changes. However, if you need to manually restart:

### Method 1: Stop and Restart Manually

1. **Find the running process:**
   ```bash
   ps aux | grep uvicorn | grep -v grep
   ```

2. **Stop the server:**
   - Press `Ctrl+C` in the terminal where the server is running, OR
   - Kill the process: `kill <process_id>`

3. **Restart the server:**
   ```bash
   cd backend
   uvicorn src.main:app --reload
   ```

### Method 2: Using Your Conda Environment

Since you're using the `hackathon` conda environment:

```bash
# Activate your conda environment
conda activate hackathon

# Navigate to backend directory
cd TemplateProject/backend

# Start the server
uvicorn src.main:app --reload
```

### Method 3: One-Line Restart

```bash
cd TemplateProject/backend && uvicorn src.main:app --reload
```

## Verify Server is Running

After restarting, you should see output like:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [xxxxx] using WatchFiles
INFO:     Started server process [xxxxx]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

## Test the Server

Test that it's working:
```bash
curl http://localhost:8000/api/
```

You should get: `{"message":"Hello world!"}`

## Troubleshooting

- **Port already in use**: Make sure no other process is using port 8000
- **Import errors**: Make sure all dependencies are installed: `pip install -r requirements.txt`
- **Environment variables**: Ensure your `.env` file is in the `backend` directory with correct Supabase credentials

