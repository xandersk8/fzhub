from sqlalchemy import text, inspect
from .database import engine

def migrate():
    print("🚀 Iniciando migração de banco de dados...")
    inspector = inspect(engine)
    existing_tables = inspector.get_table_names()
    
    with engine.connect() as conn:
        # Pistas (Tracks)
        if "tracks" in existing_tables:
            columns_tracks = [c['name'] for c in inspector.get_columns("tracks")]
            new_cols_tracks = [
                ("target_gold", "INTEGER"),
            ("target_silver", "INTEGER"),
            ("target_bronze", "INTEGER")
        ]
        for col_name, col_type in new_cols_tracks:
            if col_name not in columns_tracks:
                try:
                    conn.execute(text(f"ALTER TABLE tracks ADD COLUMN {col_name} {col_type};"))
                    print(f"✅ Coluna {col_name} adicionada em tracks.")
                except Exception as e:
                    print(f"❌ Erro ao adicionar {col_name}: {e}")

        # Usuários (Users)
        if "users" in existing_tables:
            columns_users = [c['name'] for c in inspector.get_columns("users")]
            new_cols_users = [
                ("xp", "INTEGER DEFAULT 0"),
                ("level", "INTEGER DEFAULT 1"),
                ("title", "VARCHAR DEFAULT 'Piloto Estreante'")
            ]
            for col_name, col_type in new_cols_users:
                if col_name not in columns_users:
                    try:
                        conn.execute(text(f"ALTER TABLE users ADD COLUMN {col_name} {col_type};"))
                        print(f"✅ Coluna {col_name} adicionada em users.")
                    except Exception as e:
                        print(f"❌ Erro ao adicionar {col_name}: {e}")

        # Voltas (Laps)
        if "laps" in existing_tables:
            columns_laps = [c['name'] for c in inspector.get_columns("laps")]
            if "setup_data" not in columns_laps:
                try:
                    conn.execute(text("ALTER TABLE laps ADD COLUMN setup_data TEXT;"))
                    print("✅ Coluna setup_data adicionada em laps.")
                except Exception as e:
                    print(f"❌ Erro ao adicionar setup_data: {e}")
        
        conn.commit()
    print("🏁 Migração concluída.")

if __name__ == "__main__":
    migrate()
