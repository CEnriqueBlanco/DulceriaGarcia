import { useState, useMemo } from 'react';

export default function InventoryTab({ inventory, adjustment, setAdjustment, saveAdjustment }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filteredInventory = useMemo(() => {
    return inventory.filter(product => {
      const matchesSearch = !searchTerm ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.category_name && product.category_name.toLowerCase().includes(searchTerm.toLowerCase()));

      let matchesStatus = true;
      if (statusFilter === 'out') matchesStatus = product.stock === 0;
      else if (statusFilter === 'critical') matchesStatus = product.stock > 0 && product.stock <= product.minimum_stock;
      else if (statusFilter === 'ok') matchesStatus = product.stock > product.minimum_stock;

      return matchesSearch && matchesStatus;
    });
  }, [inventory, searchTerm, statusFilter]);

  const selectForAdjustment = product => {
    setAdjustment({
      product_id: product.id,
      quantity: product.stock,
      reason: ''
    });
  };

  return (
    <section>
      <h2>Control y ajuste de inventario</h2>
      <div className="admin-card">
        <h3>Registrar ajuste manual</h3>
        <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '-0.5rem' }}>
          Para correcciones por conteo físico, mermas o justificaciones autorizadas.
        </p>
        <form className="admin-grid" onSubmit={saveAdjustment}>
          <label>Producto a ajustar
            <select
              value={adjustment.product_id}
              onChange={e => {
                const prod = inventory.find(p => String(p.id) === e.target.value);
                setAdjustment({
                  ...adjustment,
                  product_id: e.target.value,
                  quantity: prod ? prod.stock : 0
                });
              }}
              required
            >
              <option value="">Seleccionar producto</option>
              {inventory.map(product => (
                <option value={product.id} key={product.id}>
                  {product.code} - {product.name} (Actual: {product.stock})
                </option>
              ))}
            </select>
          </label>
          <label>Existencia real nueva
            <input
              type="number"
              min="0"
              value={adjustment.quantity}
              onChange={e => setAdjustment({ ...adjustment, quantity: e.target.value })}
              required
            />
          </label>
          <label>Motivo o justificación del ajuste
            <input
              value={adjustment.reason}
              onChange={e => setAdjustment({ ...adjustment, reason: e.target.value })}
              placeholder="Ej. Conteo físico, producto dañado, merma"
              required
            />
          </label>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="button primary" type="submit">Guardar ajuste</button>
          </div>
        </form>

        <hr style={{ margin: '1.5rem 0', borderColor: 'var(--color-border, #eee)' }} />

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
          <label style={{ flex: '1', minWidth: '220px' }}>
            Buscar por producto, código o categoría:
            <input
              type="search"
              placeholder="Ej. Chocolate, DG-..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </label>
          <label style={{ minWidth: '180px' }}>
            Filtrar por nivel de stock:
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="critical">Crítico (Stock ≤ Mínimo)</option>
              <option value="out">Sin stock (0 piezas)</option>
              <option value="ok">Stock adecuado</option>
            </select>
          </label>
          <span style={{ fontSize: '0.9rem', color: '#666', marginTop: '1.2rem' }}>
            Mostrando {filteredInventory.length} de {inventory.length} productos
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Existencia actual</th>
                <th>Stock mínimo</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '1.5rem' }}>
                    No se encontraron productos que coincidan con los filtros.
                  </td>
                </tr>
              ) : (
                filteredInventory.map(product => {
                  const isOut = product.stock === 0;
                  const isCritical = product.stock <= product.minimum_stock;
                  return (
                    <tr key={product.id}>
                      <td><code>{product.code}</code></td>
                      <td><strong>{product.name}</strong></td>
                      <td>{product.category_name}</td>
                      <td><strong>{product.stock}</strong></td>
                      <td>{product.minimum_stock}</td>
                      <td>
                        <span className={isOut ? 'badge low' : isCritical ? 'badge low' : 'badge'}>
                          {isOut ? 'Sin stock' : isCritical ? 'Crítico' : 'Normal'}
                        </span>
                      </td>
                      <td>
                        <button type="button" onClick={() => selectForAdjustment(product)}>
                          Ajustar
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
