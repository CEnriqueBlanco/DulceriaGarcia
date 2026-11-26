export default function ProductsTab({
  categoriesList,
  products,
  productForm,
  setProductForm,
  saveProduct,
  clearProductForm,
  editProduct,
  toggleProduct
}) {
  return (
    <section>
      <h2>Catálogo</h2>
      <div className="admin-card">
        <form className="admin-grid" onSubmit={saveProduct}>
          <label>Código<input value={productForm.code} onChange={e => setProductForm({ ...productForm, code: e.target.value })} required /></label>
          <label>Nombre<input value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} required /></label>
          <label>Categoría<select value={productForm.category_id} onChange={e => setProductForm({ ...productForm, category_id: e.target.value })} required>
            <option value="">Seleccionar</option>
            {categoriesList.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}
          </select></label>
          <label>Unidad<input value={productForm.unit} onChange={e => setProductForm({ ...productForm, unit: e.target.value })} /></label>
          <label>Precio compra<input type="number" min="0" step="0.01" value={productForm.purchase_price} onChange={e => setProductForm({ ...productForm, purchase_price: e.target.value })} required /></label>
          <label>Precio venta<input type="number" min="0" step="0.01" value={productForm.sale_price} onChange={e => setProductForm({ ...productForm, sale_price: e.target.value })} required /></label>
          <label>Existencia<input type="number" min="0" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: e.target.value })} required /></label>
          <label>Stock mínimo<input type="number" min="0" value={productForm.minimum_stock} onChange={e => setProductForm({ ...productForm, minimum_stock: e.target.value })} required /></label>
          <label>Imagen<input value={productForm.image} onChange={e => setProductForm({ ...productForm, image: e.target.value })} placeholder="img/producto.jpg" /></label>
          <button className="primary" type="submit">Guardar producto</button>
          <button type="button" onClick={clearProductForm}>Limpiar</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Venta</th><th>Stock</th><th>Estado</th><th /></tr></thead>
            <tbody>{products.map(product => (
              <tr key={product.id}>
                <td>{product.code}</td><td>{product.name}</td><td>{product.category_name}</td>
                <td>${Number(product.sale_price).toFixed(2)}</td><td>{product.stock}</td>
                <td>{product.active ? 'Activo' : 'Inactivo'}</td>
                <td>
                  <button type="button" onClick={() => editProduct(product)}>Editar</button>{' '}
                  <button type="button" onClick={() => toggleProduct(product)}>{product.active ? 'Desactivar' : 'Activar'}</button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
