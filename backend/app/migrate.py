from sqlalchemy import text
from .database import engine

def migrate():
    print("🚀 Iniciando migração de banco de dados...")
    with engine.connect() as conn:
        # Adicionar colunas target na tabela tracks
        try:
            conn.execute(text("ALTER TABLE tracks ADD COLUMN target_gold INTEGER;"))
            print("✅ Coluna target_gold adicionada.")
        except Exception as e:
            print(f"ℹ️ Pulando target_gold: {e}")

        try:
            conn.execute(text("ALTER TABLE tracks ADD COLUMN target_silver INTEGER;"))
            print("✅ Coluna target_silver adicionada.")
        except Exception as e:
            print(f"ℹ️ Pulando target_silver: {e}")

        try:
            conn.execute(text("ALTER TABLE tracks ADD COLUMN target_bronze INTEGER;"))
            print("✅ Coluna target_bronze adicionada.")
        except Exception as e:
            print(f"ℹ️ Pulando target_bronze: {e}")
        
        conn.commit()
    print("🏁 Migração concluída.")

if __name__ == "__main__":
    migrate()
