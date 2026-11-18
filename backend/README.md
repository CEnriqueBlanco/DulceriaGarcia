# Backend

API Express separada del frontend. Actualmente no conecta una base de datos:

- `GET /api/health` informa el estado del servicio;
- `GET /api/categories` expone las categorías del catálogo;
- `GET /api/products` deja preparado el contrato del catálogo;
- `POST /api/orders` valida la forma mínima de una orden.

Para ejecutar:

```bash
npm install
npm run dev
```

El servidor también sirve el contenido de `frontend/` en `http://localhost:3000`.
