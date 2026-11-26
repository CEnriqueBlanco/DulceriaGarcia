import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from '../src/database.js';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.resolve(scriptDirectory, '../data/catalog-seed.json');
const catalog = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

if (!Array.isArray(catalog)) {
  throw new Error('El archivo del catálogo debe contener una lista de categorías.');
}

const categoryIds = Object.fromEntries(
  db.prepare('SELECT id, slug FROM categories').all().map(category => [category.slug, category.id])
);

// Se inserta o actualiza considerando costo de compra estimado (ej. 70% del precio de venta si no viene especificado)
// y un stock inicial y mínimo adecuado para el negocio
const insertProduct = db.prepare(`
    INSERT INTO products
        (code, name, category_id, unit, description, subcategory, purchase_price, sale_price, stock, minimum_stock, image, active)
    VALUES (?, ?, ?, 'pieza', ?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(code) DO UPDATE SET
        name=excluded.name,
        category_id=excluded.category_id,
        description=excluded.description,
        subcategory=excluded.subcategory,
        purchase_price=CASE WHEN products.purchase_price > 0 THEN products.purchase_price ELSE excluded.purchase_price END,
        sale_price=excluded.sale_price,
        stock=CASE WHEN products.stock > 0 THEN products.stock ELSE excluded.stock END,
        minimum_stock=CASE WHEN products.minimum_stock > 0 THEN products.minimum_stock ELSE excluded.minimum_stock END,
        image=excluded.image,
        active=1,
        updated_at=CURRENT_TIMESTAMP
`);

const importCatalog = db.transaction(() => {
  db.prepare("UPDATE products SET active=0 WHERE code LIKE 'DG-%'").run();
  const counts = {};

  for (const category of catalog) {
    const categoryId = categoryIds[category.slug];
    if (!categoryId) throw new Error(`No existe la categoría "${category.slug}" en la base de datos.`);
    if (!Array.isArray(category.products)) {
      throw new Error(`El catálogo de "${category.slug}" no contiene una lista de productos.`);
    }

    for (const product of category.products) {
      if (!product.code || !product.name || !Number.isFinite(product.salePrice)) {
        throw new Error(`Producto inválido en la categoría "${category.slug}".`);
      }

      // Si no trae purchasePrice, se calcula con un margen comercial estándar del 30% (costo = 70% del precio venta redondeado a 2 decimales)
      const purchasePrice = Number.isFinite(product.purchasePrice)
        ? product.purchasePrice
        : Math.round(product.salePrice * 0.70 * 100) / 100;

      const initialStock = Number.isFinite(product.stock) ? product.stock : 15;
      const minimumStock = Number.isFinite(product.minimumStock) ? product.minimumStock : 5;

      insertProduct.run(
        product.code,
        product.name,
        categoryId,
        product.description || '',
        product.subcategory || 'Otros',
        purchasePrice,
        product.salePrice,
        initialStock,
        minimumStock,
        product.image || null
      );
    }
    counts[category.slug] = category.products.length;
  }

  return counts;
});

console.log(JSON.stringify(importCatalog(), null, 2));
db.close();
