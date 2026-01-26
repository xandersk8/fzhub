# 🏁 Guia Definitivo de Deploy - FZHub

Siga estes passos na ordem exata para colocar o sistema no ar.

---

## 1. Banco de Dados (Supabase)
1.  Crie uma conta em [supabase.com](https://supabase.com/).
2.  Crie um novo projeto (escolha uma senha forte e **guarde-a**).
3.  Vá em **Project Settings > Database**.
4.  Role até **Connection String**, selecione **URI** e copie o link.
    *   *Exemplo:* `postgresql://postgres:[YOUR-PASSWORD]@db.xxxx.supabase.co:5432/postgres`

---

## 2. Preparar o Código (GitHub)
1.  Crie um novo repositório **Privado** no GitHub chamado `fzhub`.
2.  No seu computador (pasta `f:\APP\FZHub`), abra o terminal e execute:
    ```bash
    git init
    git add .
    git commit -m "🚀 Ready for deployment"
    git branch -M main
    git remote add origin https://github.com/SEU_USUARIO/fzhub.git
    git push -u origin main
    ```

---

## 3. Backend (Hospedagem na Render)
1.  Crie uma conta em [render.com](https://render.com/).
2.  Clique em **New + > Web Service**.
3.  Conecte seu GitHub e selecione o repositório `fzhub`.
4.  **Configurações Importantes:**
    *   **Root Directory:** Deixe em BRANCO (raiz do projeto).
    *   **Runtime:** `Docker` (O Render detectará o arquivo `Dockerfile` na raiz automaticamente).
5.  Clique em **Advanced** e adicione as **Environment Variables**:
    *   `DATABASE_URL`: (O link que você copiou do Supabase)
    *   `SECRET_KEY`: (Crie uma senha aleatória qualquer)
    *   `ALLOWED_ORIGINS`: `https://seu-site.vercel.app` (Atualize com o link da Vercel depois)
6.  Clique em **Create Web Service**.

---

## 4. Frontend (Hospedagem na Vercel)
1.  Crie uma conta em [vercel.com](https://vercel.com/).
2.  Clique em **Add New > Project**.
3.  Importe seu repositório `fzhub`.
4.  **Configurações Importantes:**
    *   **Root Directory:** `frontend`
    *   **Framework Preset:** `Next.js`
5.  Em **Environment Variables**, adicione:
    *   `NEXT_PUBLIC_API_URL`: (A URL que você copiou da Render, **sem** a barra no final)
6.  Clique em **Deploy**. Quando terminar, ele dará um domínio (ex: `https://fzhub.vercel.app`).

---

## 5. Ajuste Final (CORS)
1.  Volte no painel da **Render** (Backend).
2.  Vá em **Environment**.
3.  Atualize `ALLOWED_ORIGINS` para incluir o domínio oficial que a Vercel te deu.
    *   *Exemplo:* `https://fzhub.vercel.app,http://localhost:3000`
4.  Salve. O backend vai reiniciar.

---

## 6. Popular o Banco (Seeder)
Para que o sistema já comece com pistas e carros:
1.  Na Render, vá na aba **Shell**.
2.  Digite: `python -m app.seeder`
3.  Isso vai carregar os dados iniciais no Supabase.

**Tudo pronto! Seu Forza Hub agora está online para o mundo!** 🏎️💨🌐
