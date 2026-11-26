# Dulcería García

## Pasos para ejecutar el proyecto

### 1. Instalar las dependencias del backend

Desde la carpeta raíz del proyecto, instalar las dependencias del backend y frontend:

```bash
npm run install:all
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

<http://localhost:3000/login>

Credenciales iniciales:

- Usuario: `admin`
- Contraseña: `admin123`

El sistema guarda los datos en `backend/data/dulceria.sqlite`. La primera ejecución crea las tablas, las categorías iniciales y el usuario administrador.
Las URL antiguas con extensión `.html` redirigen a las rutas React equivalentes. El servidor entrega la compilación React; no renderiza las páginas HTML antiguas.

## Frontend React

El frontend migrado se encuentra en `frontend-react/`. Para desarrollo de React:

```powershell
npm run frontend
```

Vite inicia el frontend en `http://localhost:5173` y envía las llamadas `/api` al backend Express.

Para ejecutar la versión compilada junto con Express:

```powershell
npm start
```

Esto compila React y sirve la aplicación completa en `http://localhost:3000`.

El código se organiza por responsabilidad: `src/pages/` contiene las pantallas, `src/pages/admin/` los componentes de cada pestaña administrativa, `src/components/` los componentes compartidos, `src/context/` el estado global del carrito y `src/data/` los datos estáticos de navegación. `src/App.jsx` define las rutas.

Si la base de datos aún no tiene el catálogo, importa los productos iniciales con `npm run import:catalog`. El comando carga `backend/data/catalog-seed.json`; ya no lee ni depende de las páginas HTML antiguas. El stock y el costo de compra no estaban en los datos migrados, por lo que los productos del catálogo comienzan en cero y deben capturarse desde Administración antes de procesar ventas.

Al abrir React, los artículos guardados en el carrito antiguo del navegador se convierten al formato nuevo usando el catálogo. Si algún artículo no puede identificarse, el carrito antiguo se conserva y se muestra un aviso.

El checkout registra pedidos y actualiza existencias, pero no procesa pagos en línea ni solicita datos de tarjeta. Los pedidos solo podrán registrarse cuando los productos tengan existencias disponibles.
