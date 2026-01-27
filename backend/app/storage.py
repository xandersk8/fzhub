import os
import httpx
from fastapi import UploadFile

# Supabase Settings
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") # We need the service role key for uploads
BUCKET_NAME = "fzhub"

async def upload_file_to_supabase(file: UploadFile, folder: str) -> str:
    """
    Uploads a file to Supabase Storage and returns the public URL.
    Returns None if Supabase is not configured or if upload fails.
    """
    if not SUPABASE_URL or not SUPABASE_KEY:
        return None

    file_content = await file.read()
    file_ext = file.filename.split(".")[-1]
    import uuid
    file_name = f"{folder}/{uuid.uuid4()}.{file_ext}"

    url = f"{SUPABASE_URL}/storage/v1/object/{BUCKET_NAME}/{file_name}"
    
    headers = {
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": file.content_type
    }

    async with httpx.AsyncClient() as client:
        resp = await client.post(url, content=file_content, headers=headers)
        if resp.status_code == 200:
            # Return public URL
            return f"{SUPABASE_URL}/storage/v1/object/public/{BUCKET_NAME}/{file_name}"
        else:
            print(f"❌ Supabase Upload Error: {resp.text}")
            return None
