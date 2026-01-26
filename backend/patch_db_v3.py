import sqlite3
import os

db_path = "f:\\APP\\FZHub\\backend\\fzhub.db"

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Update Tracks Table
    try:
        cursor.execute("ALTER TABLE tracks ADD COLUMN image_url TEXT")
        print("Added image_url to tracks.")
    except Exception as e:
        print(f"Tracks table update: {e}")

    conn.commit()
    conn.close()
    print("Database patching complete.")
else:
    print("No database found to patch.")
