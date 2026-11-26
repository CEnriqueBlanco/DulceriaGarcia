# Dulcería García

## Pasos para ejecutar el proyecto

### 1. Instalar las dependencias del backend

Desde la carpeta raíz del proyecto, ejecutar:

```bash
npm run install:backend
```

Este comando instala las dependencias necesarias para el backend dentro de la carpeta `backend/`.

### 2. Iniciar el proyecto

Después de instalar las dependencias, ejecutar:

```bash
npm run dev
```

Este comando inicia el servidor Express en modo desarrollo.

### 3. Abrir la aplicación

Cuando el servidor esté iniciado, abrir en el navegador:

<http://localhost:3000>

El backend sirve la API y también el contenido del frontend.

## Panel administrativo

Abrir:

<http://localhost:3000/login.html>

Credenciales iniciales:

- Usuario: `admin`
- Contraseña: `admin123`

El sistema guarda los datos en `backend/data/dulceria.sqlite`. La primera ejecución crea las tablas, las categorías iniciales y el usuario administrador.
