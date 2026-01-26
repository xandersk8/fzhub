import sqlite3
import os

db_path = "f:\\APP\\FZHub\\backend\\fzhub.db"

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Update Users Table
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN language TEXT DEFAULT 'pt-br'")
        print("Added language to users.")
    except Exception as e:
        print(f"Users table update: {e}")

    conn.commit()
    conn.close()
    print("Database patching complete.")
else:
    print("No database found to patch.")
