# FZHub - Environment Variables Example 🔑

## Backend (.env)
Copie esses valores para um arquivo `.env` na pasta `backend`.

```env
# URL do Supabase (Vá em Settings > Database > Connection String > URI)
# Exemplo: postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres
DATABASE_URL=postgresql://postgres:SUA_SENHA_AQUI@db.xxxxxxxx.supabase.co:5432/postgres

# Chave secreta para os Tokens JWT (Gere uma frase aleatória longa)
SECRET_KEY=fzhub-super-secret-key-08234-change-this

# URLs permitidas para o CORS (Seu domínio do Vercel)
# Exemplo: http://localhost:3000,https://fzhub.vercel.app
ALLOWED_ORIGINS=http://localhost:3000,https://fzhub.vercel.app
```

---

## Frontend (.env.local)
Copie esses valores para um arquivo `.env.local` na pasta `frontend`.

```ev
# URL do seu Backend (Ex: https://fzhub-api.onrender.com ou Railway)
NEXT_PUBLIC_API_URL=https://fzhub-api.render.com
```

---

## 📋 Checklist de Deploy

### 1. Banco de Dados (Supabase)
- [ ] Criar projeto no Supabase.
- [ ] Pegar a **Connection URI** em Settings > Database.
- [ ] Substituir `postgres://` por `postgresql://` se necessário (o backend já trata isso, mas é bom conferir).

### 2. Backend (Hosting: Render ou Railway recomendado)
- [ ] Configurar as variáveis de ambiente (`DATABASE_URL`, `SECRET_KEY`, `ALLOWED_ORIGINS`).
- [ ] **Importante:** Para o OCR funcionar, o servidor precisa do binário `tesseract-ocr`.
    - No **Render**, adicione o Buildpack: `https://github.com/vladimyr/heroku-buildpack-tesseract.git` ou use um `Dockerfile`.
    - No **Railway**, ele geralmente detecta dependências de sistema ou você pode usar Docker.

### 3. Frontend (Vercel)
- [ ] Conectar o repositório GitHub.
- [ ] Configurar `NEXT_PUBLIC_API_URL`.
- [ ] O Vercel detectará automaticamente que é um projeto Next.js.
