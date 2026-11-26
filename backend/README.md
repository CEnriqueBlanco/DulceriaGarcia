# Backend

API Express con persistencia SQLite. En producción, Express también sirve la compilación de React desde `frontend-react/dist`.

Desde la raíz del proyecto:

```bash
npm run dev
```

Para desarrollo visual, inicia Vite en otra terminal:

```powershell
npm run frontend
```

El catálogo inicial se carga desde `backend/data/catalog-seed.json` con `npm run import:catalog`; el importador no lee ni sirve páginas HTML.
