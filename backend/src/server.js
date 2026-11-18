import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = Number(process.env.PORT) || 3000;
const frontendPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend');

app.use(cors());
app.use(express.json());

app.get('/api/health', (_request, response) => {
    response.json({
        status: 'ok',
        service: 'dulceria-garcia-api',
        database: 'not-configured'
    });
});

app.get('/api/categories', (_request, response) => {
    response.json([
        { slug: 'botana', name: 'Botanas', path: '/botana.html' },
        { slug: 'desechable', name: 'Desechables', path: '/desechable.html' },
        { slug: 'fiesta', name: 'Fiestas', path: '/fiesta.html' },
        { slug: 'dulces', name: 'Dulces', path: '/dulces.html' }
    ]);
});

app.get('/api/products', (_request, response) => {
    response.json({
        data: [],
        message: 'El catálogo seguirá viviendo en el frontend hasta conectar la base de datos.'
    });
});

app.post('/api/orders', (request, response) => {
    const { items } = request.body ?? {};

    if (!Array.isArray(items) || items.length === 0) {
        response.status(400).json({ error: 'La orden debe incluir al menos un producto.' });
        return;
    }

    response.status(201).json({
        status: 'pending',
        message: 'Orden recibida. La persistencia se habilitará al conectar la base de datos.'
    });
});

app.use(express.static(frontendPath));

app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(port, () => {
    console.log(`Dulcería García disponible en http://localhost:${port}`);
});
