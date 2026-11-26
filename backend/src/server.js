import cors from 'cors';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './database.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const jwtSecret = process.env.JWT_SECRET || 'dulceria-garcia-development-secret';
const frontendPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend-react/dist');

app.use(cors());
app.use(express.json());

function slugify(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function createToken(user) {
    return jwt.sign({ id: user.id, role: user.role, name: user.name }, jwtSecret, { expiresIn: '8h' });
}

function requireAuth(request, response, next) {
    const authorization = request.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (!token) {
        response.status(401).json({ error: 'Debes iniciar sesión.' });
        return;
    }
    try {
        const payload = jwt.verify(token, jwtSecret);
        const user = db.prepare('SELECT id, name, username, role, active FROM users WHERE id = ?').get(payload.id);
        if (!user || !user.active) {
            response.status(401).json({ error: 'La sesión ya no es válida.' });
            return;
        }
        request.user = user;
        next();
    } catch {
        response.status(401).json({ error: 'Sesión inválida o expirada.' });
    }
}

function requireAdmin(request, response, next) {
    if (request.user.role !== 'admin') {
        response.status(403).json({ error: 'Se requieren permisos de administrador.' });
        return;
    }
    next();
}

function requireInventoryAccess(request, response, next) {
    if (!['admin', 'cashier'].includes(request.user.role)) {
        response.status(403).json({ error: 'No tienes permisos para esta operación.' });
        return;
    }
    next();
}

app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok', service: 'dulceria-garcia-api', database: 'sqlite' });
});

app.post('/api/auth/login', (request, response) => {
    const { username, password } = request.body ?? {};
    if (!username || !password) {
        response.status(400).json({ error: 'Usuario y contraseña son obligatorios.' });
        return;
    }
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username).trim());
    if (!user || !user.active || !bcrypt.compareSync(String(password), user.password_hash)) {
        response.status(401).json({ error: 'Credenciales inválidas.' });
        return;
    }
    response.json({
        token: createToken(user),
        user: { id: user.id, name: user.name, username: user.username, role: user.role }
    });
});

app.post('/api/auth/logout', requireAuth, (_request, response) => {
    response.json({ message: 'Sesión cerrada.' });
});

app.get('/api/auth/me', requireAuth, (request, response) => {
    response.json({ user: request.user });
});

app.get('/api/categories', (_request, response) => {
    response.json(db.prepare('SELECT * FROM categories WHERE active = 1 ORDER BY name').all());
});

app.post('/api/categories', requireAuth, requireAdmin, (request, response) => {
    const name = String(request.body?.name ?? '').trim();
    if (!name) {
        response.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
        return;
    }
    try {
        const result = db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?)').run(name, slugify(name));
        response.status(201).json(db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid));
    } catch (error) {
        response.status(409).json({ error: 'Ya existe una categoría con ese nombre.' });
    }
});

app.put('/api/categories/:id', requireAuth, requireAdmin, (request, response) => {
    const id = Number(request.params.id);
    const name = String(request.body?.name ?? '').trim();
    if (!name) {
        response.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
        return;
    }
    const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(id);
    if (!existing) {
        response.status(404).json({ error: 'Categoría no encontrada.' });
        return;
    }
    db.prepare('UPDATE categories SET name = ?, slug = ?, active = ? WHERE id = ?')
        .run(name, slugify(name), request.body.active === false ? 0 : 1, id);
    response.json(db.prepare('SELECT * FROM categories WHERE id = ?').get(id));
});

app.get('/api/products', (request, response) => {
    const search = String(request.query.search ?? '').trim().toLowerCase();
    const category = String(request.query.category ?? '').trim();
    let sql = `
        SELECT p.*, c.name AS category_name, c.slug AS category_slug
        FROM products p JOIN categories c ON c.id = p.category_id
        WHERE p.active = 1
    `;
    const parameters = [];
    if (search) {
        sql += ' AND (LOWER(p.name) LIKE ? OR LOWER(p.code) LIKE ?)';
        parameters.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
        sql += ' AND c.slug = ?';
        parameters.push(category);
    }
    sql += ' ORDER BY p.name';
    response.json(db.prepare(sql).all(...parameters));
});

app.get('/api/admin/products', requireAuth, requireAdmin, (_request, response) => {
    response.json(db.prepare(`
        SELECT p.*, c.name AS category_name
        FROM products p JOIN categories c ON c.id = p.category_id
        ORDER BY p.name
    `).all());
});

app.post('/api/products', requireAuth, requireAdmin, (request, response) => {
    const body = request.body ?? {};
    const required = ['code', 'name', 'category_id'];
    if (required.some(field => body[field] === undefined || String(body[field]).trim() === '')) {
        response.status(400).json({ error: 'Código, nombre y categoría son obligatorios.' });
        return;
    }
    const purchasePrice = Number(body.purchase_price);
    const salePrice = Number(body.sale_price);
    const stock = Number(body.stock ?? 0);
    const minimumStock = Number(body.minimum_stock ?? 0);
    if (![purchasePrice, salePrice, stock, minimumStock].every(Number.isFinite)
        || purchasePrice < 0 || salePrice < 0 || stock < 0 || minimumStock < 0
        || !Number.isInteger(stock) || !Number.isInteger(minimumStock)) {
        response.status(400).json({ error: 'Precios y existencias deben ser números válidos y no negativos.' });
        return;
    }
    try {
        const result = db.prepare(`
            INSERT INTO products (code, name, category_id, unit, description, subcategory, purchase_price, sale_price, stock, minimum_stock, image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            String(body.code).trim(), String(body.name).trim(), Number(body.category_id),
            String(body.unit || 'pieza').trim(), String(body.description || '').trim(),
            String(body.subcategory || '').trim(),
            purchasePrice, salePrice, stock, minimumStock, body.image || null
        );
        response.status(201).json(db.prepare(`
            SELECT p.*, c.name AS category_name FROM products p
            JOIN categories c ON c.id = p.category_id WHERE p.id = ?
        `).get(result.lastInsertRowid));
    } catch (error) {
        response.status(409).json({ error: 'El código o la categoría no son válidos.' });
    }
});

app.put('/api/products/:id', requireAuth, requireAdmin, (request, response) => {
    const id = Number(request.params.id);
    const body = request.body ?? {};
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
        response.status(404).json({ error: 'Producto no encontrado.' });
        return;
    }
    const purchasePrice = Number(body.purchase_price ?? existing.purchase_price);
    const salePrice = Number(body.sale_price ?? existing.sale_price);
    const stock = Number(body.stock ?? existing.stock);
    const minimumStock = Number(body.minimum_stock ?? existing.minimum_stock);
    if (![purchasePrice, salePrice, stock, minimumStock].every(Number.isFinite)
        || purchasePrice < 0 || salePrice < 0 || stock < 0 || minimumStock < 0) {
        response.status(400).json({ error: 'Precios y existencias deben ser válidos.' });
        return;
    }
    try {
        db.prepare(`
            UPDATE products SET code=?, name=?, category_id=?, unit=?, description=?, subcategory=?, purchase_price=?,
                sale_price=?, stock=?, minimum_stock=?, image=?, active=?, updated_at=CURRENT_TIMESTAMP
            WHERE id=?
        `).run(
            String(body.code ?? existing.code).trim(), String(body.name ?? existing.name).trim(),
            Number(body.category_id ?? existing.category_id), String(body.unit ?? existing.unit).trim(),
            String(body.description ?? existing.description ?? '').trim(),
            String(body.subcategory ?? existing.subcategory ?? '').trim(), purchasePrice, salePrice,
            stock, minimumStock, body.image ?? existing.image,
            body.active === undefined ? existing.active : (body.active ? 1 : 0), id
        );
        response.json(db.prepare('SELECT * FROM products WHERE id = ?').get(id));
    } catch {
        response.status(409).json({ error: 'El código ya está registrado o la categoría no existe.' });
    }
});

app.patch('/api/products/:id/status', requireAuth, requireAdmin, (request, response) => {
    const id = Number(request.params.id);
    if (typeof request.body?.active !== 'boolean') {
        response.status(400).json({ error: 'El estado activo es obligatorio.' });
        return;
    }
    const result = db.prepare('UPDATE products SET active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
        .run(request.body.active ? 1 : 0, id);
    if (!result.changes) {
        response.status(404).json({ error: 'Producto no encontrado.' });
        return;
    }
    response.json(db.prepare('SELECT * FROM products WHERE id = ?').get(id));
});

app.get('/api/users', requireAuth, requireAdmin, (_request, response) => {
    response.json(db.prepare('SELECT id, name, username, role, active, created_at FROM users ORDER BY name').all());
});

app.post('/api/users', requireAuth, requireAdmin, (request, response) => {
    const { name, username, password, role = 'cashier' } = request.body ?? {};
    if (!name || !username || !password || !['admin', 'cashier'].includes(role)) {
        response.status(400).json({ error: 'Nombre, usuario, contraseña y rol válido son obligatorios.' });
        return;
    }
    if (String(password).length < 6) {
        response.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
        return;
    }
    try {
        const result = db.prepare(`
            INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, ?)
        `).run(String(name).trim(), String(username).trim(), bcrypt.hashSync(String(password), 10), role);
        response.status(201).json(db.prepare('SELECT id, name, username, role, active FROM users WHERE id=?').get(result.lastInsertRowid));
    } catch {
        response.status(409).json({ error: 'Ese nombre de usuario ya existe.' });
    }
});

app.patch('/api/users/:id', requireAuth, requireAdmin, (request, response) => {
    const id = Number(request.params.id);
    const existing = db.prepare('SELECT * FROM users WHERE id=?').get(id);
    if (!existing) {
        response.status(404).json({ error: 'Usuario no encontrado.' });
        return;
    }
    if (existing.role === 'admin' && request.body.active === false) {
        const activeAdmins = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND active=1").get().count;
        if (activeAdmins <= 1) {
            response.status(400).json({ error: 'No puedes desactivar al último administrador activo.' });
            return;
        }
    }
    const name = String(request.body.name ?? existing.name).trim();
    const role = request.body.role ?? existing.role;
    const active = request.body.active === undefined ? existing.active : (request.body.active ? 1 : 0);
    if (!['admin', 'cashier'].includes(role)) {
        response.status(400).json({ error: 'Rol no válido.' });
        return;
    }
    db.prepare('UPDATE users SET name=?, role=?, active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
        .run(name, role, active, id);
    if (request.body.password) {
        if (String(request.body.password).length < 6) {
            response.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
            return;
        }
        db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(bcrypt.hashSync(String(request.body.password), 10), id);
    }
    response.json(db.prepare('SELECT id, name, username, role, active FROM users WHERE id=?').get(id));
});

app.get('/api/inventory', requireAuth, requireInventoryAccess, (request, response) => {
    const search = String(request.query.search ?? '').trim();
    const category = String(request.query.category ?? '').trim();
    const status = String(request.query.status ?? '').trim();
    let sql = `
        SELECT p.*, c.name AS category_name
        FROM products p JOIN categories c ON c.id=p.category_id WHERE 1=1
    `;
    const parameters = [];
    if (search) {
        sql += ' AND (LOWER(p.name) LIKE ? OR LOWER(p.code) LIKE ?)';
        parameters.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
    }
    if (category) {
        sql += ' AND c.id = ?';
        parameters.push(Number(category));
    }
    if (status === 'critical') sql += ' AND p.stock <= p.minimum_stock';
    if (status === 'ok') sql += ' AND p.stock > p.minimum_stock';
    if (status === 'out') sql += ' AND p.stock = 0';
    sql += ' ORDER BY p.name';
    response.json(db.prepare(sql).all(...parameters));
});

app.post('/api/inventory/adjustments', requireAuth, requireInventoryAccess, (request, response) => {
    const { product_id, quantity, reason } = request.body ?? {};
    const productId = Number(product_id);
    const newStock = Number(quantity);
    if (!Number.isInteger(productId) || !Number.isInteger(newStock) || newStock < 0 || !String(reason ?? '').trim()) {
        response.status(400).json({ error: 'Producto, cantidad nueva y motivo son obligatorios.' });
        return;
    }
    const product = db.prepare('SELECT * FROM products WHERE id=?').get(productId);
    if (!product) {
        response.status(404).json({ error: 'Producto no encontrado.' });
        return;
    }
    const transaction = db.transaction(() => {
        db.prepare('UPDATE products SET stock=?, updated_at=CURRENT_TIMESTAMP WHERE id=?').run(newStock, productId);
        db.prepare(`
            INSERT INTO stock_movements (product_id, user_id, type, quantity, reason, previous_stock, new_stock)
            VALUES (?, ?, 'adjustment', ?, ?, ?, ?)
        `).run(productId, request.user.id, newStock - product.stock, String(reason).trim(), product.stock, newStock);
    });
    transaction();
    response.json(db.prepare('SELECT * FROM products WHERE id=?').get(productId));
});

app.post('/api/inventory/entries', requireAuth, requireInventoryAccess, (request, response) => {
    const { supplier_name = '', entry_date, items } = request.body ?? {};
    if (!entry_date || !Array.isArray(items) || items.length === 0) {
        response.status(400).json({ error: 'Fecha y al menos un producto son obligatorios.' });
        return;
    }
    let total = 0;
    for (const item of items) {
        const quantity = Number(item.quantity);
        const unitCost = Number(item.unit_cost);
        if (!Number.isInteger(Number(item.product_id)) || !Number.isInteger(quantity) || quantity <= 0
            || !Number.isFinite(unitCost) || unitCost < 0) {
            response.status(400).json({ error: 'Cada entrada debe incluir producto, cantidad y costo válidos.' });
            return;
        }
        total += quantity * unitCost;
    }
    const transaction = db.transaction(() => {
        const entry = db.prepare(`
            INSERT INTO merchandise_entries (supplier_name, entry_date, user_id, total)
            VALUES (?, ?, ?, ?)
        `).run(String(supplier_name).trim(), entry_date, request.user.id, total);
        for (const item of items) {
            const product = db.prepare('SELECT * FROM products WHERE id=?').get(Number(item.product_id));
            if (!product) throw new Error('PRODUCT_NOT_FOUND');
            const quantity = Number(item.quantity);
            const unitCost = Number(item.unit_cost);
            db.prepare('INSERT INTO merchandise_entry_items (entry_id, product_id, quantity, unit_cost) VALUES (?, ?, ?, ?)')
                .run(entry.lastInsertRowid, product.id, quantity, unitCost);
            db.prepare('UPDATE products SET stock=stock+?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
                .run(quantity, product.id);
            db.prepare(`
                INSERT INTO stock_movements (product_id, user_id, type, quantity, reason, previous_stock, new_stock, unit_cost)
                VALUES (?, ?, 'entry', ?, 'Entrada de mercancía', ?, ?, ?)
            `).run(product.id, request.user.id, quantity, product.stock, product.stock + quantity, unitCost);
        }
        return entry.lastInsertRowid;
    });
    try {
        const entryId = transaction();
        response.status(201).json(db.prepare(`
            SELECT me.*, u.name AS registered_by
            FROM merchandise_entries me LEFT JOIN users u ON u.id=me.user_id
            WHERE me.id=?
        `).get(entryId));
    } catch {
        response.status(404).json({ error: 'Uno de los productos no existe.' });
    }
});

app.get('/api/inventory/entries', requireAuth, requireInventoryAccess, (_request, response) => {
    const entries = db.prepare(`
        SELECT me.*, u.name AS registered_by
        FROM merchandise_entries me LEFT JOIN users u ON u.id=me.user_id
        ORDER BY me.entry_date DESC, me.id DESC
    `).all();
    for (const entry of entries) {
        entry.items = db.prepare(`
            SELECT mei.*, p.name AS product_name, p.code
            FROM merchandise_entry_items mei JOIN products p ON p.id=mei.product_id
            WHERE mei.entry_id=?
        `).all(entry.id);
    }
    response.json(entries);
});

app.get('/api/inventory/movements', requireAuth, requireInventoryAccess, (_request, response) => {
    response.json(db.prepare(`
        SELECT sm.*, p.name AS product_name, p.code, u.name AS user_name
        FROM stock_movements sm JOIN products p ON p.id=sm.product_id
        LEFT JOIN users u ON u.id=sm.user_id
        ORDER BY sm.created_at DESC, sm.id DESC LIMIT 500
    `).all());
});

app.get('/api/inventory/alerts', requireAuth, requireInventoryAccess, (_request, response) => {
    response.json(db.prepare(`
        SELECT p.*, c.name AS category_name
        FROM products p JOIN categories c ON c.id=p.category_id
        WHERE p.active=1 AND p.stock <= p.minimum_stock
        ORDER BY p.stock ASC, p.name
    `).all());
});

app.post('/api/orders', (request, response) => {
    const items = Array.isArray(request.body?.items) ? request.body.items : [];
    if (!items.length) {
        response.status(400).json({ error: 'La orden debe incluir al menos un producto.' });
        return;
    }
    try {
        const transaction = db.transaction(() => {
            let total = 0;
            const normalized = [];
            const requestedQuantities = new Map();
            for (const item of items) {
                const productId = Number(item.product_id);
                const quantity = Number(item.quantity);
                if (!Number.isInteger(productId) || productId <= 0
                    || !Number.isInteger(quantity) || quantity <= 0) {
                    throw new Error('INVALID_ITEM');
                }
                requestedQuantities.set(productId, (requestedQuantities.get(productId) || 0) + quantity);
            }

            for (const [productId, quantity] of requestedQuantities) {
                const product = db.prepare('SELECT * FROM products WHERE id=? AND active=1').get(productId);
                if (!product) throw new Error('INVALID_ITEM');
                if (product.stock < quantity) throw new Error('INSUFFICIENT_STOCK');
                total += product.sale_price * quantity;
                normalized.push({ product, quantity });
            }
            const order = db.prepare("INSERT INTO orders (status, total) VALUES ('pending', ?)").run(total);
            for (const { product, quantity } of normalized) {
                db.prepare('INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price) VALUES (?, ?, ?, ?, ?)')
                    .run(order.lastInsertRowid, product.id, product.name, quantity, product.sale_price);
                db.prepare('UPDATE products SET stock=stock-?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
                    .run(quantity, product.id);
                db.prepare(`
                    INSERT INTO stock_movements (product_id, type, quantity, reason, previous_stock, new_stock)
                    VALUES (?, 'sale', ?, 'Venta en punto de venta', ?, ?)
                `).run(product.id, quantity, product.stock, product.stock - quantity);
            }
            return { id: order.lastInsertRowid, status: 'pending', total };
        });
        response.status(201).json(transaction());
    } catch (error) {
        if (error.message === 'INSUFFICIENT_STOCK') {
            response.status(409).json({ error: 'No hay existencias suficientes para completar la venta.' });
            return;
        }
        response.status(400).json({ error: 'Hay un producto inválido en la orden.' });
    }
});

app.use(express.static(frontendPath));

app.use((request, response, next) => {
    if (request.method === 'GET' && request.accepts('html')) {
        response.sendFile(path.join(frontendPath, 'index.html'), error => {
            if (error) next(error);
        });
        return;
    }
    next();
});

app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(port, () => {
    console.log(`Dulcería García disponible en http://localhost:${port}`);
});
