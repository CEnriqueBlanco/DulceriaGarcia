import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const databaseDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data');
fs.mkdirSync(databaseDirectory, { recursive: true });

const databasePath = process.env.DATABASE_PATH || path.join(databaseDirectory, 'dulceria.sqlite');
const db = new Database(databasePath);
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'cashier')),
        active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE,
        active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
    );

    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        category_id INTEGER NOT NULL,
        unit TEXT NOT NULL DEFAULT 'pieza',
        description TEXT,
        subcategory TEXT NOT NULL DEFAULT '',
        purchase_price REAL NOT NULL CHECK (purchase_price >= 0),
        sale_price REAL NOT NULL CHECK (sale_price >= 0),
        stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
        minimum_stock INTEGER NOT NULL DEFAULT 0 CHECK (minimum_stock >= 0),
        image TEXT,
        active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        user_id INTEGER,
        type TEXT NOT NULL CHECK (type IN ('entry', 'sale', 'adjustment', 'return')),
        quantity INTEGER NOT NULL,
        reason TEXT,
        previous_stock INTEGER NOT NULL,
        new_stock INTEGER NOT NULL,
        unit_cost REAL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS merchandise_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        supplier_name TEXT,
        entry_date TEXT NOT NULL,
        user_id INTEGER,
        total REAL NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS merchandise_entry_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        unit_cost REAL NOT NULL CHECK (unit_cost >= 0),
        FOREIGN KEY (entry_id) REFERENCES merchandise_entries(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        contact_name TEXT,
        phone TEXT,
        email TEXT,
        notes TEXT,
        active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS supplier_products (
        supplier_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (supplier_id, product_id),
        FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        status TEXT NOT NULL DEFAULT 'pending',
        total REAL NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        unit_price REAL NOT NULL CHECK (unit_price >= 0),
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id)
    );
`);

const productColumns = db.prepare('PRAGMA table_info(products)').all().map(column => column.name);
if (!productColumns.includes('subcategory')) {
    db.exec("ALTER TABLE products ADD COLUMN subcategory TEXT NOT NULL DEFAULT ''");
}

const stockColumns = db.prepare('PRAGMA table_info(stock_movements)').all().map(column => column.name);
if (!stockColumns.includes('order_id')) {
    db.exec('ALTER TABLE stock_movements ADD COLUMN order_id INTEGER REFERENCES orders(id)');
}

const orderColumns = db.prepare('PRAGMA table_info(orders)').all().map(column => column.name);
if (!orderColumns.includes('payment')) {
    db.exec('ALTER TABLE orders ADD COLUMN payment REAL');
}
if (!orderColumns.includes('payment_method')) {
    db.exec("ALTER TABLE orders ADD COLUMN payment_method TEXT");
}
if (!orderColumns.includes('change_due')) {
    db.exec('ALTER TABLE orders ADD COLUMN change_due REAL');
}
if (!orderColumns.includes('user_id')) {
    db.exec('ALTER TABLE orders ADD COLUMN user_id INTEGER REFERENCES users(id)');
}

const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
if (categoryCount === 0) {
    const insertCategory = db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?)');
    insertCategory.run('Dulces', 'dulces');
    insertCategory.run('Botanas', 'botanas');
    insertCategory.run('Desechables', 'desechables');
    insertCategory.run('Fiestas', 'fiestas');
}

const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
if (productCount === 0) {
    const categories = Object.fromEntries(
        db.prepare('SELECT id, slug FROM categories').all().map(category => [category.slug, category.id])
    );
    const insertProduct = db.prepare(`
        INSERT INTO products
            (code, name, category_id, unit, description, purchase_price, sale_price, stock, minimum_stock, image)
        VALUES (?, ?, ?, 'pieza', ?, ?, ?, ?, ?, ?)
    `);
    const seedProducts = [
        ['DG-DUL-001', 'Bianchi Chocolate Original', 'dulces', 'Caja con 10 piezas', 55, 80, 20, 5, 'img/ImgDulces/Chocolates/BinchiOriginal.jpeg'],
        ['DG-DUL-002', 'Paleta Cochita', 'dulces', 'Paleta tradicional', 8, 15, 30, 8, null],
        ['DG-BOT-001', 'Bolitas de fuego', 'botanas', 'Bolsa surtida', 12, 22, 18, 5, null],
        ['DG-BOT-002', 'Palomitas de queso', 'botanas', 'Bolsa mediana', 18, 30, 12, 4, null],
        ['DG-DES-001', 'Platos desechables', 'desechables', 'Paquete', 25, 45, 25, 6, null],
        ['DG-DES-002', 'Vasos desechables', 'desechables', 'Paquete', 20, 35, 25, 6, null],
        ['DG-FIE-001', 'Piñata tradicional', 'fiestas', 'Piñata mediana', 180, 320, 4, 2, 'img/piñata.png']
    ];
    for (const [code, name, slug, description, purchasePrice, salePrice, stock, minimumStock, image] of seedProducts) {
        insertProduct.run(code, name, categories[slug], description, purchasePrice, salePrice, stock, minimumStock, image);
    }
}

const adminCount = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'").get().count;
if (adminCount === 0) {
    db.prepare(`
        INSERT INTO users (name, username, password_hash, role)
        VALUES (?, ?, ?, 'admin')
    `).run('Administrador', 'admin', bcrypt.hashSync('admin123', 10));
}

export default db;
