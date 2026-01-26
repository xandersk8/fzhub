import sqlite3
import os

db_path = "f:\\APP\\FZHub\\backend\\fzhub.db"

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    try:
        # Add is_highlighted to laps
        cursor.execute("ALTER TABLE laps ADD COLUMN is_highlighted BOOLEAN DEFAULT 0")
        print("Added is_highlighted column to laps table.")
    except sqlite3.OperationalError as e:
        print(f"Error or column already exists in laps: {e}")
        
    try:
        # Create votes table if it doesn't exist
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
        print("Ensured votes table exists.")
    except Exception as e:
        print(f"Error creating votes table: {e}")

    try:
        # Create comments table if it doesn't exist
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
        print("Ensured comments table exists.")
    except Exception as e:
        print(f"Error creating comments table: {e}")

    conn.commit()
    conn.close()
    print("Migration completed!")
else:
    print("Database file not found. It will be created fresh on next start.")
