# Usar uma imagem base oficial de Python
FROM python:3.11-slim

# Instalar dependências de sistema (Tesseract e drivers Postgres)
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    tesseract-ocr-por \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Configurar diretório de trabalho
WORKDIR /app

# Copiar requirements do backend e instalar dependências Python
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copiar o código do backend para a pasta de trabalho
COPY backend/ .

# Criar pastas para uploads estáticos caso não existam
RUN mkdir -p static/laps static/avatars static/tracks

# Expor a porta que o FastAPI vai rodar
EXPOSE 8000

# Comando para iniciar o servidor
# Como copiamos o conteúdo de 'backend/' para '/app', o módulo 'app.main' estará disponível diretamente
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
