# ---- Backend: Node.js + Express ----
FROM node:20-alpine

# Directorio de trabajo dentro del contenedor
WORKDIR /src

# Copiamos primero los archivos de dependencias para aprovechar la cache de Docker
COPY package*.json ./

# Instalamos dependencias de producción
RUN npm install --omit=dev

# Copiamos el resto del código fuente
COPY . .

# Render asigna el puerto dinámicamente vía la variable de entorno PORT.
# Asegurate de que tu server.js / index.js use: const PORT = process.env.PORT || 3000;
EXPOSE 3000

CMD ["node", "src/server.js"]
