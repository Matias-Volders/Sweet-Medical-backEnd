# Sweet Medical - Plataforma de Seguro de la Salud - Backend


**Desarrollo de Software - 1C 2026 - Grupo 12**


Guía de despliegue del proyecto Sweet Medical: aplicación para gestión de turnos médicos, compuesta por un backend en Node.js/Express y un frontend en React + Vite, con base de datos MongoDB.


## Stack


- **Base de datos:** MongoDB Atlas (plan Free)
- **Backend:** Node.js / Express (Docker)
- **Frontend:** React + Vite (Docker)
- **Hosting:** Render (Web Services)


---


## Base de datos - MongoDB Atlas


1. Registrarse en [MongoDB Atlas](https://www.mongodb.com/atlas) con la cuenta institucional.
2. Elegir el plan **Free**, dejar provider y región sugeridos, y hacer clic en **Create Deployment**.
3. Atlas registra automáticamente la IP local en la whitelist y genera un usuario y contraseña de base de datos. Copiar la contraseña y hacer clic en **Create Database User**.
4. Hacer clic en **Choose a connection method** → **Drivers**.
5. Copiar el *connection string* (formato `mongodb+srv://...`).
6. Agregar el nombre de la base de datos antes del `?` en el connection string.


---


## Backend - Docker 


El backend incluye un `Dockerfile` y un dockerignore en la raíz del proyecto para construir y correr la imagen.


Este archivo define:
- La imagen base de Node.js que se utilizará.
- El directorio de trabajo dentro del contenedor.
- La copia de los archivos de dependencias (`package.json` y `package-lock.json`).
- La instalación de las dependencias de producción.
- La copia del código fuente de la aplicación.
- La exposición del puerto utilizado por el servidor.
- El comando que inicia la aplicación.
> **Nota:** Para subir una nueva versión de la aplicación no es necesario modificar el Dockerfile.
---


## Backend - Render


1. Registrarse en [Render](https://render.com) con la cuenta institucional.
2. Crear un nuevo **Web Service**, eligiendo **GitHub** como provider.
3. Autorizar el acceso a GitHub y seleccionar el repositorio del backend del grupo 12.
4. Configurar el servicio:
   - **Name:** identificador de la URL del servicio.
   - **Language:** `Docker`.
   - **Instance Type:** `Free`.
5. Agregar las variables de entorno:


   | Variable | Descripción |
   |---|---|
   | `FRONTEND_URL` | Url del frontend desplegado |
   | `MONGODB_URI` | Nombre de la base de datos (ejemplo: mongodb+srv://tolmedo_db_user:tomas@cluster0.gvidm4g.mongodb.net/?appName=Cluster0) |
   | `PORT` | Puerto usado por el proyecto (ejemplo:8080)|
   | `JWT_SECRET` | Secreto para firmar los tokens JWT (ejemplo: esto es una clave seguridad)|


6. Configurar el **Health Check Path** en `/health`.
7. Deshabilitar **Auto-Deploy** (para controlar manualmente los despliegues).
8. Hacer clic en **Deploy Web Service**.
9. Una vez desplegado, Render muestra un rango de IPs de salida (Outbound IP Addresses) que deben agregarse a la whitelist de Mongo Atlas.


---


## Habilitar acceso de Render en MongoDB Atlas


1. En Mongo Atlas, ir a **Database & Network Access → IP Access List**.
2. Agregar cada uno de los rangos de IP mostrados por Render (por ejemplo `74.220.48.0/24`), con un comentario identificatorio (`Render IP 1`, `Render IP 2`, etc.).
3. Se recomienda cargar todas las IPs listadas por Render para evitar errores de conexión si Render rota la IP de salida.


---


## Deploy de nuevas versiones


- Render está configurado para desplegar desde una rama específica del repositorio (por ejemplo `release1.1.0` o una rama de entrega puntual).
- Para cambiar la rama: en la sección **Build**, hacer clic en **Edit** junto a **Branch** y seleccionar la nueva rama por ejemplo `release1.2.0`.
- Para subir una nueva versión:
  1. Hacer `git push` con el nuevo commit a la rama configurada.
  2. Lanzar manualmente el deploy desde Render:
     - **Deploy latest commit** → si no cambió la rama.
     - **Clear build cache & deploy** → si se cambió la rama, para forzar un build limpio.


---


## Resumen del flujo


```
MongoDB Atlas (DB)
      ↓ connection string
Backend (Render / Docker) ←→ IP whitelist en Atlas
      ↓ REACT_APP_API_URL
Frontend (Render / Docker)
```


