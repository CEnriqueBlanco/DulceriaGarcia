import { useState, useEffect, useMemo } from 'react';

function SupplierProductsModal({ supplier, api, onClose }) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/api/suppliers/${supplier.id}/products`)
      .then(setProducts)
      .catch(err => setError(err.message));
  }, [supplier.id]);

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3 style={{ margin: 0 }}>📦 Productos que surte {supplier.name}</h3>
          <button type="button" className="btn-cancel" style={{ padding: '6px 14px' }} onClick={onClose}>Cerrar</button>
        </div>
        {error && <p className="form-error">{error}</p>}
        {!products && <p style={{ color: '#666' }}>Cargando…</p>}
        {products && products.length === 0 && <p style={{ color: '#666' }}>Este proveedor aún no tiene productos asignados.</p>}
        {products && products.length > 0 && (
          <div className="table-wrap admin-styled-table">
            <table>
              <thead>
                <tr><th>Código</th><th>Producto</th><th>Precio de venta</th></tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td><code>{product.code}</code></td>
                    <td><strong>{product.name}</strong></td>
                    <td>${Number(product.sale_price).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function EditSupplierView({ supplierForm, setSupplierForm, saveSupplier, onBack, products }) {
  return (
    <div className="admin-edit-view">
      <div className="admin-edit-header">
        <button type="button" className="admin-back-btn" onClick={onBack}>
          ← Regresar a proveedores
        </button>
        <div style={{ marginTop: '12px' }}>
          <h2 style={{ margin: 0 }}>Editar Proveedor: <span style={{ color: 'var(--rosa)' }}>{supplierForm.name || 'Sin nombre'}</span></h2>
          <p style={{ color: '#666', margin: '4px 0 0 0' }}>
            Modifica los datos de contacto y las notas de este proveedor.
          </p>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: '20px' }}>
        <form className="admin-form-grid" onSubmit={saveSupplier}>
          <div className="form-group">
            <label>Nombre del proveedor</label>
            <input
              value={supplierForm.name}
              onChange={e => setSupplierForm({ ...supplierForm, name: e.target.value })}
              placeholder="Nombre de la empresa o distribuidor"
              required
            />
          </div>

          <div className="form-group">
            <label>Persona de contacto</label>
            <input
              value={supplierForm.contact_name}
              onChange={e => setSupplierForm({ ...supplierForm, contact_name: e.target.value })}
              placeholder="Nombre del contacto"
            />
          </div>

          <div className="form-group">
            <label>Teléfono</label>
            <input
              value={supplierForm.phone}
              onChange={e => setSupplierForm({ ...supplierForm, phone: e.target.value })}
              placeholder="Ej. 477-123-4567"
            />
          </div>

          <div className="form-group">
            <label>Correo electrónico</label>
            <input
              type="email"
              value={supplierForm.email}
              onChange={e => setSupplierForm({ ...supplierForm, email: e.target.value })}
              placeholder="contacto@proveedor.com"
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Notas (productos que surte, condiciones, etc.)</label>
            <input
              value={supplierForm.notes}
              onChange={e => setSupplierForm({ ...supplierForm, notes: e.target.value })}
              placeholder="Ej. Surte dulces y botanas los martes"
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Productos que surte</label>
            <div className="supplier-products-picker">
              {products.map(product => {
                const checked = (supplierForm.product_ids ?? []).some(id => Number(id) === Number(product.id));
                return (
                  <label key={product.id} className={checked ? 'checked' : ''}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={e => {
                        setSupplierForm(prev => ({
                          ...prev,
                          product_ids: e.target.checked
                            ? [...(prev.product_ids ?? []), product.id]
                            : (prev.product_ids ?? []).filter(id => Number(id) !== Number(product.id))
                        }));
                      }}
                    />
                    <span className="picker-info">
                      <strong>{product.name}</strong>
                      <code>{product.code}</code>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-actions-full">
            <button className="button primary" type="submit">
              Actualizar Proveedor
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

export default function SuppliersTab({ suppliers, products, supplierForm, setSupplierForm, saveSupplier, clearSupplierForm, editSupplier, toggleSupplier, api }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [productsModal, setProductsModal] = useState(null);
  const isEditing = Boolean(supplierForm.id);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(supplier => {
      const matchesSearch = !searchTerm ||
        supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (supplier.contact_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (supplier.phone || '').includes(searchTerm);
      return matchesSearch;
    });
  }, [suppliers, searchTerm]);

  if (isEditing) {
    return (
      <EditSupplierView
        supplierForm={supplierForm}
        setSupplierForm={setSupplierForm}
        saveSupplier={saveSupplier}
        onBack={clearSupplierForm}
        products={products}
      />
    );
  }

  return (
    <section>
      <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Directorio de Proveedores</h2>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '0.95rem' }}>
            Contactos de quienes surten mercancía a la dulcería.
          </p>
        </div>
        <div className="filter-stats-badge">
          {filteredSuppliers.length} de {suppliers.length} proveedores
        </div>
      </div>

      <div className="admin-card">
        {/* FORMULARIO DE ALTA */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '8px' }}>
          <h3 style={{ margin: 0 }}>✨ Registrar Nuevo Proveedor</h3>
          <span style={{ fontSize: '0.85rem', color: '#888' }}>
            Guarda el contacto para futuras entradas de mercancía
          </span>
        </div>

        <form className="admin-form-grid" onSubmit={saveSupplier}>
          <div className="form-group">
            <label>Nombre del proveedor</label>
            <input
              value={supplierForm.name}
              onChange={e => setSupplierForm({ ...supplierForm, name: e.target.value })}
              placeholder="Nombre de la empresa o distribuidor"
              required
            />
          </div>

          <div className="form-group">
            <label>Persona de contacto</label>
            <input
              value={supplierForm.contact_name}
              onChange={e => setSupplierForm({ ...supplierForm, contact_name: e.target.value })}
              placeholder="Nombre del contacto"
            />
          </div>

          <div className="form-group">
            <label>Teléfono</label>
            <input
              value={supplierForm.phone}
              onChange={e => setSupplierForm({ ...supplierForm, phone: e.target.value })}
              placeholder="Ej. 477-123-4567"
            />
          </div>

          <div className="form-group">
            <label>Correo electrónico</label>
            <input
              type="email"
              value={supplierForm.email}
              onChange={e => setSupplierForm({ ...supplierForm, email: e.target.value })}
              placeholder="contacto@proveedor.com"
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Notas (productos que surte, condiciones, etc.)</label>
            <input
              value={supplierForm.notes}
              onChange={e => setSupplierForm({ ...supplierForm, notes: e.target.value })}
              placeholder="Ej. Surte dulces y botanas los martes"
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Productos que surte (opcional — puedes asignarlos después)</label>
            <div className="supplier-products-picker">
              {products.length === 0 && <small>No hay productos registrados.</small>}
              {products.map(product => {
                const checked = (supplierForm.product_ids ?? []).some(id => Number(id) === Number(product.id));
                return (
                  <label key={product.id} className={checked ? 'checked' : ''}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={e => {
                        setSupplierForm(prev => ({
                          ...prev,
                          product_ids: e.target.checked
                            ? [...(prev.product_ids ?? []), product.id]
                            : (prev.product_ids ?? []).filter(id => Number(id) !== Number(product.id))
                        }));
                      }}
                    />
                    <span className="picker-info">
                      <strong>{product.name}</strong>
                      <code>{product.code}</code>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-actions-full">
            <button className="button primary" type="submit">
              Guardar Proveedor
            </button>
          </div>
        </form>

        <hr style={{ margin: '2rem 0 1.5rem', borderColor: 'rgba(248,28,156,.14)' }} />

        {/* BARRA DE BÚSQUEDA */}
        <div className="admin-filter-bar">
          <div className="filter-input-wrap">
            <span className="filter-icon">🔍</span>
            <input
              type="search"
              placeholder="Buscar por nombre, contacto o teléfono..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* TABLA DE PROVEEDORES */}
        <div className="table-wrap admin-styled-table">
          <table>
            <thead>
              <tr>
                <th>Proveedor</th>
                <th>Contacto</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Notas</th>
                <th>Surte</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem', color: '#888' }}>
                    No hay proveedores registrados que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map(supplier => (
                  <tr key={supplier.id}>
                    <td><strong>{supplier.name}</strong></td>
                    <td>{supplier.contact_name || '—'}</td>
                    <td>{supplier.phone || '—'}</td>
                    <td>{supplier.email || '—'}</td>
                    <td><small>{supplier.notes || '—'}</small></td>
                    <td>
                      <button type="button" className="action-btn-edit" onClick={() => setProductsModal(supplier)}>
                        {(supplier.product_count ?? 0)} producto(s)
                      </button>
                    </td>
                    <td>
                      <span className={supplier.active ? 'badge' : 'badge low'}>
                        {supplier.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button type="button" className="action-btn-edit" onClick={() => editSupplier(supplier)}>
                          Editar
                        </button>
                        <button
                          type="button"
                          className={supplier.active ? 'action-btn-toggle' : 'action-btn-activate'}
                          onClick={() => toggleSupplier(supplier)}
                        >
                          {supplier.active ? 'Desactivar' : 'Activar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {productsModal && (
        <SupplierProductsModal supplier={productsModal} api={api} onClose={() => setProductsModal(null)} />
      )}
    </section>
  );
}
