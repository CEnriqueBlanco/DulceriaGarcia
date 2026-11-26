export default function InventoryTab({ inventory, adjustment, setAdjustment, saveAdjustment }) {
  return (
    <section>
      <h2>Inventario</h2>
      <div className="admin-card">
        <form className="admin-grid" onSubmit={saveAdjustment}>
          <label>Producto<select value={adjustment.product_id} onChange={e => setAdjustment({ ...adjustment, product_id: e.target.value })} required>
            <option value="">Seleccionar</option>
            {inventory.map(product => <option value={product.id} key={product.id}>{product.code} - {product.name}</option>)}
          </select></label>
          <label>Existencia nueva<input type="number" min="0" value={adjustment.quantity} onChange={e => setAdjustment({ ...adjustment, quantity: e.target.value })} required /></label>
          <label>Motivo<input value={adjustment.reason} onChange={e => setAdjustment({ ...adjustment, reason: e.target.value })} required /></label>
          <button className="primary" type="submit">Guardar ajuste</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Existencia</th><th>Mínimo</th><th>Estado</th></tr></thead>
            <tbody>{inventory.map(product => (
              <tr key={product.id}>
                <td>{product.code}</td><td>{product.name}</td><td>{product.category_name}</td>
                <td>{product.stock}</td><td>{product.minimum_stock}</td>
                <td><span className={product.stock <= product.minimum_stock ? 'badge low' : 'badge'}>
                  {product.stock === 0 ? 'Sin stock' : product.stock <= product.minimum_stock ? 'Crítico' : 'Normal'}
                </span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
