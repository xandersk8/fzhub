from sqlalchemy import text
from .database import engine

def migrate():
    print("🚀 Iniciando migração de banco de dados...")
    with engine.connect() as conn:
        # Novas colunas para TRACKS
        cols_tracks = ["target_gold", "target_silver", "target_bronze"]
        for col in cols_tracks:
            try:
                conn.execute(text(f"ALTER TABLE tracks ADD COLUMN {col} INTEGER;"))
                print(f"✅ Coluna {col} adicionada em tracks.")
            except Exception: pass

        # Novas colunas para USERS
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN xp INTEGER DEFAULT 0;"))
            conn.execute(text("ALTER TABLE users ADD COLUMN level INTEGER DEFAULT 1;"))
            conn.execute(text("ALTER TABLE users ADD COLUMN title VARCHAR DEFAULT 'Piloto Estreante';"))
            print("✅ Colunas de gamificação adicionadas em users.")
        except Exception: pass

        # Novas colunas para LAPS
        try:
            conn.execute(text("ALTER TABLE laps ADD COLUMN setup_data TEXT;"))
            print("✅ Coluna setup_data adicionada em laps.")
        except Exception: pass
        
        conn.commit()
    print("🏁 Migração concluída.")

if __name__ == "__main__":
    migrate()
