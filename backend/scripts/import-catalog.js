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
const insertProduct = db.prepare(`
    INSERT INTO products
        (code, name, category_id, unit, description, subcategory, purchase_price, sale_price, stock, minimum_stock, image, active)
    VALUES (?, ?, ?, 'pieza', ?, ?, 0, ?, 0, 0, ?, 1)
    ON CONFLICT(code) DO UPDATE SET
        name=excluded.name,
        category_id=excluded.category_id,
        description=excluded.description,
        subcategory=excluded.subcategory,
        sale_price=excluded.sale_price,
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
      insertProduct.run(
        product.code,
        product.name,
        categoryId,
        product.description || '',
        product.subcategory || 'Otros',
        product.salePrice,
        product.image || null
      );
    }
    counts[category.slug] = category.products.length;
  }

  return counts;
});

console.log(JSON.stringify(importCatalog(), null, 2));
db.close();
