import cors from 'cors';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import db from './database.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const jwtSecret = process.env.JWT_SECRET || 'dulceria-garcia-development-secret';
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const frontendPath = path.resolve(scriptDir, '../../frontend-react/dist');
const publicUploadsPath = path.resolve(scriptDir, '../../frontend-react/public/uploads');
const seedPath = path.resolve(scriptDir, '../data/catalog-seed.json');

// Asegurar carpeta de uploads
fs.mkdirSync(publicUploadsPath, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Función para persistir un nuevo producto en catalog-seed.json
function appendProductToSeed(newProduct, categorySlug) {
    try {
        if (!fs.existsSync(seedPath)) return;
        const catalog = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
        const catEntry = catalog.find(c => c.slug === categorySlug);
        if (catEntry) {
            catEntry.products = catEntry.products || [];
            catEntry.products.push({
                code: newProduct.code,
                name: newProduct.name,
                description: newProduct.description || '',
                subcategory: newProduct.subcategory || 'General',
                image: newProduct.image || '',
                salePrice: newProduct.sale_price,
                purchasePrice: newProduct.purchase_price
            });
            fs.writeFileSync(seedPath, JSON.stringify(catalog, null, 2), 'utf8');
        }
    } catch (e) {
        console.error('Error guardando en catalog-seed.json:', e);
    }
}

// Función para persistir nuevo usuario en el script de base de datos
function appendUserToSeed(userObj, plainPassword) {
    try {
        const usersSeedPath = path.resolve(scriptDir, '../data/users-seed.json');
        let usersList = [];
        if (fs.existsSync(usersSeedPath)) {
            usersList = JSON.parse(fs.readFileSync(usersSeedPath, 'utf8'));
        }
        usersList.push({
            name: userObj.name,
            username: userObj.username,
            role: userObj.role,
            password: plainPassword,
            created_at: new Date().toISOString()
        });
        fs.writeFileSync(usersSeedPath, JSON.stringify(usersList, null, 2), 'utf8');
    } catch (e) {
        console.error('Error guardando en users-seed.json:', e);
    }
}

// Servir estáticos de uploads
app.use('/uploads', express.static(publicUploadsPath));

// Subir imagen en Base64 desde el explorador de archivos
app.post('/api/upload', requireAuth, requireAdmin, (request, response) => {
    const { filename, base64Data } = request.body ?? {};
    if (!filename || !base64Data) {
        response.status(400).json({ error: 'Nombre de archivo y contenido son obligatorios.' });
        return;
    }
    try {
        const ext = path.extname(filename).toLowerCase() || '.png';
        const safeName = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`;
        const filePath = path.join(publicUploadsPath, safeName);
        const buffer = Buffer.from(base64Data.replace(/^data:image\/\w+;base64,/, ''), 'base64');
        fs.writeFileSync(filePath, buffer);
        response.json({ imagePath: `uploads/${safeName}` });
    } catch (err) {
        console.error('Error al subir imagen:', err);
        response.status(500).json({ error: 'No se pudo guardar la imagen.' });
    }
});

// Generar código automático para producto según categoría
app.get('/api/products/next-code', requireAuth, requireAdmin, (request, response) => {
    const categoryId = Number(request.query.category_id);
    let prefix = 'DG-PRD';
    if (categoryId) {
        const cat = db.prepare('SELECT slug FROM categories WHERE id = ?').get(categoryId);
        if (cat) {
            const shortSlug = cat.slug.slice(0, 3).toUpperCase();
            prefix = `DG-${shortSlug}`;
        }
    }
    const lastProduct = db.prepare(`
        SELECT code FROM products
        WHERE code LIKE ?
        ORDER BY id DESC LIMIT 1
    `).get(`${prefix}-%`);

    let nextNumber = 1;
    if (lastProduct && lastProduct.code) {
        const match = lastProduct.code.match(/-(\d+)$/);
        if (match) {
            nextNumber = Number(match[1]) + 1;
        }
    }
    const nextCode = `${prefix}-${String(nextNumber).padStart(4, '0')}`;
    response.json({ code: nextCode });
});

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

app.post('/api/auth/register-staff', (request, response) => {
    const { name, username, password, role, secretKey } = request.body ?? {};
    const trimmedSecret = String(secretKey ?? '').trim().toLowerCase();

    // Clave secreta para autorizar la creación de cuentas de personal desde la pantalla de login
    if (trimmedSecret !== 'admin') {
        response.status(403).json({ error: 'Clave de autorización incorrecta.' });
        return;
    }

    const trimmedName = String(name ?? '').trim();
    const trimmedUsername = String(username ?? '').trim().toLowerCase();
    const cleanPassword = String(password ?? '');
    const selectedRole = role === 'admin' ? 'admin' : 'cashier';

    if (!trimmedName || !trimmedUsername || !cleanPassword) {
        response.status(400).json({ error: 'Nombre, usuario y contraseña son obligatorios.' });
        return;
    }

    if (trimmedName.length < 3) {
        response.status(400).json({ error: 'El nombre debe tener al menos 3 caracteres.' });
        return;
    }

    if (trimmedUsername.length < 3 || !/^[a-z0-9_.-]+$/.test(trimmedUsername)) {
        response.status(400).json({ error: 'El usuario debe tener al menos 3 caracteres (sin espacios).' });
        return;
    }

    if (cleanPassword.length < 6) {
        response.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
        return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(trimmedUsername);
    if (existing) {
        response.status(409).json({ error: 'Ese nombre de usuario ya existe. Elige otro.' });
        return;
    }

    try {
        const hash = bcrypt.hashSync(cleanPassword, 10);
        const result = db.prepare(`
            INSERT INTO users (name, username, password_hash, role)
            VALUES (?, ?, ?, ?)
        `).run(trimmedName, trimmedUsername, hash, selectedRole);

        const newUser = db.prepare('SELECT id, name, username, role, active FROM users WHERE id = ?').get(result.lastInsertRowid);
        response.status(201).json({
            message: 'Cuenta creada exitosamente.',
            token: createToken(newUser),
            user: { id: newUser.id, name: newUser.name, username: newUser.username, role: newUser.role }
        });
    } catch (error) {
        console.error('Error al registrar personal:', error);
        response.status(500).json({ error: 'Ocurrió un error al registrar el usuario.' });
    }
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
        const createdProduct = db.prepare(`
            SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p
            JOIN categories c ON c.id = p.category_id WHERE p.id = ?
        `).get(result.lastInsertRowid);

        // Guardar automáticamente en el seed del catálogo
        appendProductToSeed(createdProduct, createdProduct.category_slug);

        response.status(201).json(createdProduct);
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
        const createdUser = db.prepare('SELECT id, name, username, role, active FROM users WHERE id=?').get(result.lastInsertRowid);
        appendUserToSeed(createdUser, String(password));
        response.status(201).json(createdUser);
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
    const hasPayment = request.body?.payment !== undefined && request.body?.payment !== null && request.body?.payment !== '';
    const payment = hasPayment ? Number(request.body.payment) : null;
    const paymentMethod = String(request.body?.payment_method ?? 'efectivo').trim() || 'efectivo';
    if (!items.length) {
        response.status(400).json({ error: 'La orden debe incluir al menos un producto.' });
        return;
    }
    if (hasPayment && (!Number.isFinite(payment) || payment < 0)) {
        response.status(400).json({ error: 'El monto recibido no es válido.' });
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
            total = Number(total.toFixed(2));
            if (hasPayment && payment < total) throw new Error('INSUFFICIENT_PAYMENT');
            const change = hasPayment ? Number((payment - total).toFixed(2)) : null;
            const status = hasPayment ? 'completed' : 'pending';
            let cashierId = null;
            try {
                const authHeader = request.headers.authorization || '';
                if (authHeader.startsWith('Bearer ')) {
                    const payload = jwt.verify(authHeader.slice(7), jwtSecret);
                    cashierId = payload.id;
                }
            } catch { cashierId = null; }
            const order = db.prepare("INSERT INTO orders (status, total, payment, payment_method, change_due, user_id) VALUES (?, ?, ?, ?, ?, ?)")
                .run(status, total, hasPayment ? payment : null, hasPayment ? paymentMethod : null, change, cashierId);
            const orderItems = [];
            for (const { product, quantity } of normalized) {
                db.prepare('INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price) VALUES (?, ?, ?, ?, ?)')
                    .run(order.lastInsertRowid, product.id, product.name, quantity, product.sale_price);
                db.prepare('UPDATE products SET stock=stock-?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
                    .run(quantity, product.id);
                db.prepare(`
                    INSERT INTO stock_movements (product_id, type, quantity, reason, previous_stock, new_stock)
                    VALUES (?, 'sale', ?, 'Venta en punto de venta', ?, ?)
                `).run(product.id, quantity, product.stock, product.stock - quantity);
                orderItems.push({
                    product_id: product.id,
                    product_name: product.name,
                    quantity,
                    unit_price: product.sale_price,
                    line_total: Number((product.sale_price * quantity).toFixed(2))
                });
            }
            return {
                id: order.lastInsertRowid,
                status,
                total,
                payment: hasPayment ? payment : null,
                payment_method: hasPayment ? paymentMethod : null,
                change_due: change,
                items: orderItems
            };
        });
        response.status(201).json(transaction());
    } catch (error) {
        if (error.message === 'INSUFFICIENT_STOCK') {
            response.status(409).json({ error: 'No hay existencias suficientes para completar la venta.' });
            return;
        }
        if (error.message === 'INSUFFICIENT_PAYMENT') {
            response.status(400).json({ error: 'El monto recibido es menor al total de la venta.' });
            return;
        }
        response.status(400).json({ error: 'Hay un producto inválido en la orden.' });
    }
});

// Detalle de una venta (para reimprimir ticket)
app.get('/api/orders/:id', requireAuth, requireInventoryAccess, (request, response) => {
    const order = db.prepare(`
        SELECT o.*, u.name AS user_name
        FROM orders o LEFT JOIN users u ON u.id = o.user_id
        WHERE o.id = ?
    `).get(Number(request.params.id));
    if (!order) {
        response.status(404).json({ error: 'Venta no encontrada.' });
        return;
    }
    order.items = db.prepare('SELECT product_id, product_name, quantity, unit_price FROM order_items WHERE order_id = ?').all(order.id);
    response.json(order);
});

// Reportes de ventas y ganancias (HU-07)
function reportPeriodCondition(period) {
    if (period === 'week') return "o.created_at >= datetime('now','localtime','-6 days','start of day')";
    if (period === 'month') return "date(o.created_at,'localtime') >= date('now','localtime','start of month')";
    return "date(o.created_at,'localtime') = date('now','localtime')";
}

app.get('/api/reports/sales', requireAuth, requireAdmin, (request, response) => {
    const period = ['day', 'week', 'month'].includes(request.query.period) ? request.query.period : 'day';
    const condition = reportPeriodCondition(period);
    const totals = db.prepare(`
        SELECT COUNT(DISTINCT o.id) AS orders_count,
               COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS revenue,
               COALESCE(SUM(oi.quantity * COALESCE(p.purchase_price, 0)), 0) AS cost,
               COALESCE(SUM(oi.quantity * (oi.unit_price - COALESCE(p.purchase_price, 0))), 0) AS profit
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        LEFT JOIN products p ON p.id = oi.product_id
        WHERE o.status = 'completed' AND ${condition}
    `).get();
    const sales = db.prepare(`
        SELECT o.id, o.created_at, o.total, o.payment, o.change_due, o.payment_method,
               (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items_count,
               (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS units_sold
        FROM orders o
        WHERE o.status = 'completed' AND ${condition}
        ORDER BY o.created_at DESC
    `).all();
    const byMethod = db.prepare(`
        SELECT COALESCE(o.payment_method, 'no registrado') AS method,
               COUNT(*) AS sales_count,
               COALESCE(SUM(o.total), 0) AS total
        FROM orders o
        WHERE o.status = 'completed' AND ${condition}
        GROUP BY o.payment_method
        ORDER BY total DESC
    `).all();
    response.json({ period, totals, sales, byMethod });
});

// Productos más vendidos (HU-08)
app.get('/api/reports/top-products', requireAuth, requireAdmin, (request, response) => {
    const period = ['day', 'week', 'month'].includes(request.query.period) ? request.query.period : 'day';
    const top = db.prepare(`
        SELECT oi.product_name AS name,
               COALESCE(p.code, '') AS code,
               SUM(oi.quantity) AS units_sold,
               SUM(oi.quantity * oi.unit_price) AS revenue,
               SUM(oi.quantity * (oi.unit_price - COALESCE(p.purchase_price, 0))) AS profit
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        LEFT JOIN products p ON p.id = oi.product_id
        WHERE o.status = 'completed' AND ${reportPeriodCondition(period)}
        GROUP BY oi.product_name
        ORDER BY units_sold DESC, revenue DESC
        LIMIT 10
    `).all();
    response.json(top);
});

// ===== PROVEEDORES (HU-09) =====
app.get('/api/suppliers', requireAuth, requireAdmin, (_request, response) => {
    response.json(db.prepare(`
        SELECT s.*,
               (SELECT COUNT(*) FROM supplier_products sp WHERE sp.supplier_id = s.id) AS product_count
        FROM suppliers s ORDER BY s.name
    `).all());
});

app.post('/api/suppliers', requireAuth, requireAdmin, (request, response) => {
    const { name, contact_name = '', phone = '', email = '', notes = '' } = request.body ?? {};
    if (!String(name ?? '').trim()) {
        response.status(400).json({ error: 'El nombre del proveedor es obligatorio.' });
        return;
    }
    const result = db.prepare(`
        INSERT INTO suppliers (name, contact_name, phone, email, notes)
        VALUES (?, ?, ?, ?, ?)
    `).run(String(name).trim(), String(contact_name).trim(), String(phone).trim(), String(email).trim(), String(notes).trim());
    response.status(201).json(db.prepare('SELECT * FROM suppliers WHERE id = ?').get(result.lastInsertRowid));
});

app.put('/api/suppliers/:id', requireAuth, requireAdmin, (request, response) => {
    const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(Number(request.params.id));
    if (!supplier) {
        response.status(404).json({ error: 'Proveedor no encontrado.' });
        return;
    }
    const { name, contact_name = '', phone = '', email = '', notes = '' } = request.body ?? {};
    if (!String(name ?? '').trim()) {
        response.status(400).json({ error: 'El nombre del proveedor es obligatorio.' });
        return;
    }
    db.prepare(`
        UPDATE suppliers SET name = ?, contact_name = ?, phone = ?, email = ?, notes = ? WHERE id = ?
    `).run(String(name).trim(), String(contact_name).trim(), String(phone).trim(), String(email).trim(), String(notes).trim(), supplier.id);
    response.json(db.prepare('SELECT * FROM suppliers WHERE id = ?').get(supplier.id));
});

app.patch('/api/suppliers/:id/status', requireAuth, requireAdmin, (request, response) => {
    const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(Number(request.params.id));
    if (!supplier) {
        response.status(404).json({ error: 'Proveedor no encontrado.' });
        return;
    }
    db.prepare('UPDATE suppliers SET active = ? WHERE id = ?').run(supplier.active ? 0 : 1, supplier.id);
    response.json(db.prepare('SELECT * FROM suppliers WHERE id = ?').get(supplier.id));
});

// Relación proveedor-producto (S-02-T-07)
app.put('/api/suppliers/:id/products', requireAuth, requireAdmin, (request, response) => {
    const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(Number(request.params.id));
    if (!supplier) {
        response.status(404).json({ error: 'Proveedor no encontrado.' });
        return;
    }
    const productIds = Array.isArray(request.body?.product_ids)
        ? [...new Set(request.body.product_ids.map(Number).filter(Number.isInteger))]
        : null;
    if (!productIds) {
        response.status(400).json({ error: 'Debe enviar la lista de productos que surte el proveedor.' });
        return;
    }
    const transaction = db.transaction(() => {
        const placeholders = productIds.map(() => '?').join(',') || 'NULL';
        db.prepare(`DELETE FROM supplier_products WHERE supplier_id = ? AND product_id NOT IN (${placeholders})`)
            .run(supplier.id, ...productIds);
        const insert = db.prepare('INSERT OR IGNORE INTO supplier_products (supplier_id, product_id) VALUES (?, ?)');
        for (const productId of productIds) {
            const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
            if (exists) insert.run(supplier.id, productId);
        }
    });
    transaction();
    response.json({ supplier_id: supplier.id, product_ids: productIds });
});

app.get('/api/suppliers/:id/products', requireAuth, requireAdmin, (request, response) => {
    const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(Number(request.params.id));
    if (!supplier) {
        response.status(404).json({ error: 'Proveedor no encontrado.' });
        return;
    }
    response.json(db.prepare(`
        SELECT p.id, p.code, p.name, p.sale_price
        FROM supplier_products sp JOIN products p ON p.id = sp.product_id
        WHERE sp.supplier_id = ? ORDER BY p.name
    `).all(supplier.id));
});

app.get('/api/products/:id/suppliers', requireAuth, requireAdmin, (request, response) => {
    const product = db.prepare('SELECT id FROM products WHERE id = ?').get(Number(request.params.id));
    if (!product) {
        response.status(404).json({ error: 'Producto no encontrado.' });
        return;
    }
    response.json(db.prepare(`
        SELECT s.id, s.name, s.phone, s.contact_name
        FROM supplier_products sp JOIN suppliers s ON s.id = sp.supplier_id
        WHERE sp.product_id = ? ORDER BY s.name
    `).all(product.id));
});

// ===== RESPALDO DE BASE DE DATOS (HU-10) =====
const databaseFilePath = process.env.DATABASE_PATH || path.resolve(scriptDir, '../data/dulceria.sqlite');
const backupsDirectory = path.resolve(scriptDir, '../data/backups');

app.get('/api/admin/backups', requireAuth, requireAdmin, (_request, response) => {
    try {
        if (!fs.existsSync(backupsDirectory)) {
            response.json([]);
            return;
        }
        const files = fs.readdirSync(backupsDirectory)
            .filter(file => file.endsWith('.sqlite'))
            .map(file => {
                const stats = fs.statSync(path.join(backupsDirectory, file));
                return { file, size_kb: Math.round(stats.size / 1024), created_at: stats.mtime.toISOString() };
            })
            .sort((a, b) => b.created_at.localeCompare(a.created_at));
        response.json(files);
    } catch (error) {
        console.error(error);
        response.status(500).json({ error: 'No se pudieron listar los respaldos.' });
    }
});

app.post('/api/admin/backup', requireAuth, requireAdmin, (_request, response) => {
    try {
        db.pragma('wal_checkpoint(TRUNCATE)');
        fs.mkdirSync(backupsDirectory, { recursive: true });
        const fileName = `dulceria-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.sqlite`;
        fs.copyFileSync(databaseFilePath, path.join(backupsDirectory, fileName));
        response.status(201).json({ message: `Respaldo creado correctamente: ${fileName}`, file: fileName });
    } catch (error) {
        console.error(error);
        response.status(500).json({ error: 'No se pudo generar el respaldo.' });
    }
});

// Devolución de productos vinculada a una venta (HU-13)
app.post('/api/inventory/returns', requireAuth, requireInventoryAccess, (request, response) => {
    const { order_id, product_id, quantity, reason } = request.body ?? {};
    const orderId = Number(order_id);
    const productId = Number(product_id);
    const returnQuantity = Number(quantity);
    if (!Number.isInteger(orderId) || !Number.isInteger(productId) || !Number.isInteger(returnQuantity)
        || returnQuantity <= 0 || !String(reason ?? '').trim()) {
        response.status(400).json({ error: 'Venta, producto, cantidad y motivo son obligatorios para la devolución.' });
        return;
    }
    const order = db.prepare("SELECT * FROM orders WHERE id = ? AND status = 'completed'").get(orderId);
    if (!order) {
        response.status(404).json({ error: 'No se encontró una venta cobrada con ese folio.' });
        return;
    }
    const soldItem = db.prepare(
        'SELECT * FROM order_items WHERE order_id = ? AND product_id = ?'
    ).get(orderId, productId);
    if (!soldItem) {
        response.status(400).json({ error: 'Ese producto no pertenece a la venta seleccionada.' });
        return;
    }
    const alreadyReturned = db.prepare(`
        SELECT COALESCE(SUM(quantity), 0) AS total
        FROM stock_movements
        WHERE order_id = ? AND product_id = ? AND type = 'return'
    `).get(orderId, productId).total;
    if (returnQuantity > soldItem.quantity - alreadyReturned) {
        response.status(400).json({
            error: `Solo puedes devolver ${soldItem.quantity - alreadyReturned} unidad(es) de este producto en esa venta (vendidas: ${soldItem.quantity}, ya devueltas: ${alreadyReturned}).`
        });
        return;
    }
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!product) {
        response.status(404).json({ error: 'Producto no encontrado.' });
        return;
    }
    const transaction = db.transaction(() => {
        const newStock = product.stock + returnQuantity;
        db.prepare('UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newStock, productId);
        db.prepare(`
            INSERT INTO stock_movements (product_id, user_id, type, quantity, reason, previous_stock, new_stock, order_id)
            VALUES (?, ?, 'return', ?, ?, ?, ?, ?)
        `).run(productId, request.user.id, returnQuantity, `Devolución venta #${orderId}: ${String(reason).trim()}`, product.stock, newStock, orderId);
        return newStock;
    });
    transaction();
    response.json({
        product: db.prepare('SELECT * FROM products WHERE id = ?').get(productId),
        returned: returnQuantity,
        remaining: soldItem.quantity - alreadyReturned - returnQuantity
    });
});

// Listado/búsqueda de ventas para devoluciones (HU-13)
app.get('/api/orders', requireAuth, requireInventoryAccess, (request, response) => {
    const search = String(request.query.search ?? '').trim();
    const period = String(request.query.period ?? '').trim();
    const onlyMine = request.query.mine === '1';
    const onlyPending = request.query.pending === '1';
    const parameters = [];
    let where = "o.status = 'completed'";
    if (period === 'day') where += " AND date(o.created_at,'localtime') = date('now','localtime')";
    if (period === 'week') where += " AND o.created_at >= datetime('now','localtime','-6 days','start of day')";
    if (onlyMine) {
        where += ' AND o.user_id = ?';
        parameters.push(request.user.id);
    }
    if (onlyPending) {
        where += ` AND EXISTS (
            SELECT 1 FROM order_items oi3
            WHERE oi3.order_id = o.id
              AND oi3.quantity > COALESCE((SELECT SUM(sm.quantity) FROM stock_movements sm
                  WHERE sm.order_id = o.id AND sm.product_id = oi3.product_id AND sm.type = 'return'), 0)
        )`;
    }
    if (search) {
        where += ' AND (CAST(o.id AS TEXT) = ? OR LOWER(COALESCE(u.name, \"\")) LIKE ? OR EXISTS (SELECT 1 FROM order_items oi2 WHERE oi2.order_id = o.id AND LOWER(oi2.product_name) LIKE ?))';
        parameters.push(search, `%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
    }
    const orders = db.prepare(`
        SELECT o.id, o.created_at, o.total, o.payment_method, u.name AS user_name,
               (
                   SELECT JSON_GROUP_ARRAY(JSON_OBJECT('product_id', oi.product_id, 'product_name', oi.product_name, 'quantity', oi.quantity, 'unit_price', oi.unit_price, 'returned',
                       COALESCE((SELECT SUM(sm.quantity) FROM stock_movements sm WHERE sm.order_id = o.id AND sm.product_id = oi.product_id AND sm.type = 'return'), 0)
                   ))
                   FROM order_items oi WHERE oi.order_id = o.id
               ) AS items_json
        FROM orders o LEFT JOIN users u ON u.id = o.user_id
        WHERE ${where}
        ORDER BY o.created_at DESC
        LIMIT 25
    `).all(...parameters);
    response.json(orders.map(order => ({
        id: order.id,
        created_at: order.created_at,
        total: order.total,
        payment_method: order.payment_method,
        user_name: order.user_name,
        items: JSON.parse(order.items_json)
    })));
});

// Corte de caja del día (HU-14)
app.get('/api/pos/day-summary', requireAuth, requireInventoryAccess, (_request, response) => {
    const condition = "o.status = 'completed' AND date(o.created_at,'localtime') = date('now','localtime')";
    const totals = db.prepare(`
        SELECT COUNT(DISTINCT o.id) AS sales_count,
               COALESCE(SUM(oi.quantity), 0) AS units_sold,
               COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total_collected
        FROM orders o JOIN order_items oi ON oi.order_id = o.id
        WHERE ${condition}
    `).get();
    const byMethod = db.prepare(`
        SELECT o.payment_method AS method, COUNT(*) AS sales_count, COALESCE(SUM(o.total), 0) AS total
        FROM orders o
        WHERE ${condition}
        GROUP BY o.payment_method
    `).all();
    const recentSales = db.prepare(`
        SELECT o.id, o.created_at, o.total, o.payment_method,
               (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS units_sold
        FROM orders o
        WHERE ${condition}
        ORDER BY o.created_at DESC
        LIMIT 10
    `).all();
    const cashExpected = byMethod.find(m => m.method === 'efectivo')?.total ?? 0;
    response.json({ totals, byMethod, recentSales, cash_expected: Number(cashExpected.toFixed(2)) });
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
