import { useState, useMemo } from 'react';

function AdjustProductView({ product, adjustment, setAdjustment, saveAdjustment, onBack }) {
  return (
    <div className="admin-edit-view">
      <div className="admin-edit-header">
        <button type="button" className="admin-back-btn" onClick={onBack}>
          ← Regresar al inventario
        </button>
        <div style={{ marginTop: '12px' }}>
          <h2 style={{ margin: 0 }}>Ajustar Stock: <span style={{ color: 'var(--rosa)' }}>{product.name}</span></h2>
          <p style={{ color: '#666', margin: '4px 0 0 0' }}>
            Registra la existencia real del producto tras un conteo físico, merma o corrección autorizada.
          </p>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: '20px' }}>
        {/* Resumen del producto */}
        <div className="adjust-product-summary">
          <div className="summary-item">
            <small>Código</small>
            <code>{product.code}</code>
          </div>
          <div className="summary-item">
            <small>Categoría</small>
            <span className="category-pill">{product.category_name || '—'}</span>
          </div>
          <div className="summary-item">
            <small>Existencia actual</small>
            <strong>{product.stock}</strong>
          </div>
          <div className="summary-item">
            <small>Stock mínimo</small>
            <strong>{product.minimum_stock}</strong>
          </div>
          <div className="summary-item">
            <small>Estado</small>
            <span className={product.stock === 0 || product.stock <= product.minimum_stock ? 'badge low' : 'badge'}>
              {product.stock === 0 ? 'Sin stock' : product.stock <= product.minimum_stock ? 'Crítico' : 'Normal'}
            </span>
          </div>
        </div>

        <form className="admin-form-grid" onSubmit={saveAdjustment}>
          <div className="form-group">
            <label>Existencia real nueva</label>
            <input
              type="number"
              min="0"
              value={adjustment.quantity}
              onChange={e => setAdjustment({ ...adjustment, quantity: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Motivo o justificación del ajuste</label>
            <input
              value={adjustment.reason}
              onChange={e => setAdjustment({ ...adjustment, reason: e.target.value })}
              placeholder="Ej. Conteo físico, producto dañado, merma"
              required
            />
          </div>

          <div className="form-actions-full">
            <button className="button primary" type="submit">
              Guardar Ajuste
            </button>
            <button type="button" className="btn-cancel" onClick={onBack}>
              ✕ Cancelar y Regresar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function InventoryTab({ inventory, adjustment, setAdjustment, saveAdjustment }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [adjustingProduct, setAdjustingProduct] = useState(null);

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
    setAdjustingProduct(product);
  };

  // SI ESTAMOS AJUSTANDO UN PRODUCTO, SE MUESTRA LA VISTA DEDICADA
  if (adjustingProduct) {
    return (
      <AdjustProductView
        product={inventory.find(p => String(p.id) === String(adjustingProduct.id)) || adjustingProduct}
        adjustment={adjustment}
        setAdjustment={setAdjustment}
        saveAdjustment={saveAdjustment}
        onBack={() => setAdjustingProduct(null)}
      />
    );
  }

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Control y Ajuste de Inventario</h2>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '0.95rem' }}>
            Consulta existencias y envía productos a ajuste con su justificación.
          </p>
        </div>
        <div className="filter-stats-badge">
          {filteredInventory.length} de {inventory.length} productos
        </div>
      </div>

      <div className="admin-card">
        {/* FILTROS Y BÚSQUEDA */}
        <div className="admin-filter-bar">
          <div className="filter-input-wrap">
            <span className="filter-icon">🔍</span>
            <input
              type="search"
              placeholder="Buscar por producto, código o categoría..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-select-wrap">
            <span className="filter-icon">📦</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="critical">Crítico (Stock ≤ Mínimo)</option>
              <option value="out">Sin stock (0 piezas)</option>
              <option value="ok">Stock adecuado</option>
            </select>
          </div>
        </div>

        {/* TABLA DE INVENTARIO */}
        <div className="table-wrap admin-styled-table">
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
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: '#888' }}>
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
                      <td><span className="category-pill">{product.category_name || '—'}</span></td>
                      <td><strong>{product.stock}</strong></td>
                      <td>{product.minimum_stock}</td>
                      <td>
                        <span className={isOut || isCritical ? 'badge low' : 'badge'}>
                          {isOut ? 'Sin stock' : isCritical ? 'Crítico' : 'Normal'}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="action-btn-edit" onClick={() => selectForAdjustment(product)}>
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
