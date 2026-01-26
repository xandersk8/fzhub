import sqlite3
import os

db_path = "f:\\APP\\FZHub\\backend\\fzhub.db"

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # 1. Update Users Table
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT 0")
        print("Added is_admin to users.")
    except Exception as e:
        print(f"Users table update: {e}")

    # 2. Update Laps Table
    try:
        cursor.execute("ALTER TABLE laps ADD COLUMN is_highlighted BOOLEAN DEFAULT 0")
        print("Added is_highlighted to laps.")
    except Exception as e:
        print(f"Laps table update: {e}")

    # 3. Create Tables if they don't exist
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS votes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            lap_id INTEGER,
            user_id INTEGER,
            vote_type TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(lap_id) REFERENCES laps(id),
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            lap_id INTEGER,
            user_id INTEGER,
            content TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(lap_id) REFERENCES laps(id),
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)
    
    conn.commit()
    conn.close()
    print("Database patching complete.")
else:
    print("No database found to patch.")
