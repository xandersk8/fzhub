# FZHub Deployment Guide 🚀

## 1. Banco de Dados (Supabase)
O FZHub usa SQLite localmente, mas para produção recomenda-se **PostgreSQL** (Supabase).

1.  Crie um projeto no [Supabase](https://supabase.com/).
2.  Vá em **Settings > Database** e copie a **Connection String** (URI).
3.  No seu servidor (backend), instale o driver do Postgres:
    ```bash
    pip install psycopg2-binary
    ```
4.  Crie um arquivo `.env` na pasta `backend`:
    ```env
    DATABASE_URL=postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres
    SECRET_KEY=sua_chave_secreta_aqui
    ```
5.  Atualize o `backend/app/database.py` para ler a URL do ambiente.

## 2. Hospedagem Backend (Render ou Railway)
Como o backend é Python (FastAPI), você pode usar Render ou Railway.

*   Conecte seu repositório GitHub.
*   **Build Command:** `pip install -r requirements.txt`
*   **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

## 3. Hospedagem Frontend (Vercel)
O Next.js é otimizado para a Vercel.

1.  Conecte seu repositório no [Vercel](https://vercel.com/).
2.  Configure a variável de ambiente:
    *   `NEXT_PUBLIC_API_URL`: URL do seu backend hospedado.

## 4. GitHub
1.  Inicie o repositório: `git init`
2.  Adicione os arquivos: `git add .`
3.  Commit: `git commit -m "Initial commit"`
4.  Push: `git push origin main`

---

### Observação sobre Imagens
Em produção (Vercel/Render), os arquivos salvos localmente em `static/` podem ser perdidos em reinicializações (são sistemas efêmeros). Recomenda-se usar o **Supabase Storage** ou **Cloudinary** para salvar os avatares e mapas de pista no futuro.
