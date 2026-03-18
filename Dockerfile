# Gunakan image Node.js versi terbaru
FROM node:18-slim

# Install library pendukung sistem (Penting untuk kestabilan)
RUN apt-get update && apt-get install -y \
    git \
    && rm -rf /var/lib/apt/lists/*

# Tentukan direktori kerja di dalam server
WORKDIR /app

# Salin file package.json terlebih dahulu untuk install library
COPY package.json .
RUN npm install

# Salin semua file script Anda ke server
COPY . .

# Perintah untuk menjalankan bot saat server nyala
CMD ["npm", "start"]