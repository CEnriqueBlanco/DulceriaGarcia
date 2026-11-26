import { useState, useMemo } from 'react';

export default function EntriesTab({ inventory, entries, entryForm, setEntryForm, saveEntry }) {
  const [items, setItems] = useState([]);
  const [currentItem, setCurrentItem] = useState({ product_id: '', quantity: 1, unit_cost: '' });
  const [filterSupplier, setFilterSupplier] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const supplierOptions = useMemo(
    () => [...new Set(entries.map(e => e.supplier_name).filter(Boolean))].sort(),
    [entries]
  );

  const filteredEntries = useMemo(() => entries.filter(entry => {
    const matchesSupplier = !filterSupplier || entry.supplier_name === filterSupplier;
    const matchesFrom = !filterFrom || entry.entry_date >= filterFrom;
    const matchesTo = !filterTo || entry.entry_date <= filterTo;
    return matchesSupplier && matchesFrom && matchesTo;
  }), [entries, filterSupplier, filterFrom, filterTo]);

  const filteredTotal = useMemo(
    () => filteredEntries.reduce((sum, entry) => sum + Number(entry.total), 0),
    [filteredEntries]
  );

  const addItem = event => {
    event.preventDefault();
    const productId = Number(currentItem.product_id);
    const quantity = Number(currentItem.quantity);
    const unitCost = Number(currentItem.unit_cost);

    if (!productId || quantity <= 0 || unitCost < 0 || isNaN(unitCost)) {
      alert('Selecciona un producto y especifica cantidad y costo unitario válidos.');
      return;
    }

    const prod = inventory.find(p => p.id === productId);
    if (!prod) return;

    // Si ya existe el producto en la lista de partidas, actualizarlo
    const existingIndex = items.findIndex(item => item.product_id === productId);
    if (existingIndex >= 0) {
      const updated = [...items];
      updated[existingIndex].quantity += quantity;
      updated[existingIndex].unit_cost = unitCost;
      setItems(updated);
    } else {
      setItems([
        ...items,
        {
          product_id: productId,
          product_name: prod.name,
          code: prod.code,
          quantity,
          unit_cost: unitCost
        }
      ]);
    }

    setCurrentItem({ product_id: '', quantity: 1, unit_cost: '' });
  };

  const removeItem = index => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmitEntry = event => {
    event.preventDefault();
    if (items.length === 0) {
      alert('Debes agregar al menos una partida de producto a la entrada.');
      return;
    }
    saveEntry({
      supplier_name: entryForm.supplier_name,
      entry_date: entryForm.entry_date,
      items
    });
    setItems([]);
  };

  const totalEntry = items.reduce((sum, item) => sum + item.quantity * item.unit_cost, 0);

  return (
    <section>
      <h2>Entrada de mercancía (Compras / Recepción)</h2>
      <div className="admin-card">
        <h3>Nueva recepción de mercancía</h3>
        
        {/* Datos generales de la entrada */}
        <div className="admin-grid" style={{ marginBottom: '1rem' }}>
          <label>Proveedor
            <input
              value={entryForm.supplier_name}
              onChange={e => setEntryForm({ ...entryForm, supplier_name: e.target.value })}
              placeholder="Nombre del proveedor o distribuidor"
            />
          </label>
          <label>Fecha de entrada
            <input
              type="date"
              value={entryForm.entry_date}
              onChange={e => setEntryForm({ ...entryForm, entry_date: e.target.value })}
              required
            />
          </label>
        </div>

        {/* Formulario para agregar partidas */}
        <fieldset style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
          <legend style={{ fontWeight: 'bold' }}>Agregar partida / producto</legend>
          <div className="admin-grid">
            <label>Producto
              <select
                value={currentItem.product_id}
                onChange={e => {
                  const prod = inventory.find(p => String(p.id) === e.target.value);
                  setCurrentItem({
                    ...currentItem,
                    product_id: e.target.value,
                    unit_cost: prod ? prod.purchase_price : ''
                  });
                }}
              >
                <option value="">Seleccionar producto</option>
                {inventory.map(product => (
                  <option value={product.id} key={product.id}>
                    {product.code} - {product.name}
                  </option>
                ))}
              </select>
            </label>
            <label>Cantidad recibida
              <input
                type="number"
                min="1"
                value={currentItem.quantity}
                onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })}
              />
            </label>
            <label>Costo unitario ($)
              <input
                type="number"
                min="0"
                step="0.01"
                value={currentItem.unit_cost}
                onChange={e => setCurrentItem({ ...currentItem, unit_cost: e.target.value })}
              />
            </label>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="button" className="button primary" onClick={addItem}>+ Agregar a la entrada</button>
            </div>
          </div>
        </fieldset>

        {/* Tabla de partidas agregadas */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4>Partidas en esta recepción ({items.length})</h4>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Costo unitario</th>
                  <th>Importe</th>
                  <th>Quitar</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#888', padding: '1rem' }}>
                      No has agregado ningún producto a esta recepción. Agrega al menos uno arriba.
                    </td>
                  </tr>
                ) : (
                  items.map((item, index) => (
                    <tr key={index}>
                      <td><code>{item.code}</code></td>
                      <td>{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>${Number(item.unit_cost).toFixed(2)}</td>
                      <td>${(item.quantity * item.unit_cost).toFixed(2)}</td>
                      <td>
                        <button type="button" onClick={() => removeItem(index)}>✕</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
            <strong style={{ fontSize: '1.1rem' }}>Total de la compra: ${totalEntry.toFixed(2)}</strong>
            <button
              className="button primary"
              type="button"
              disabled={items.length === 0}
              onClick={handleSubmitEntry}
            >
              Finalizar y registrar entrada
            </button>
          </div>
        </div>

        <hr style={{ margin: '2rem 0', borderColor: 'var(--color-border, #eee)' }} />

        {/* Historial de entradas */}
        <h3>Historial de entradas registradas</h3>

        {/* FILTROS POR PROVEEDOR Y FECHAS (S-02-T-08) */}
        <div className="admin-filter-bar">
          <div className="filter-select-wrap">
            <span className="filter-icon">🚚</span>
            <select value={filterSupplier} onChange={e => setFilterSupplier(e.target.value)}>
              <option value="">Todos los proveedores</option>
              {supplierOptions.map(name => <option value={name} key={name}>{name}</option>)}
            </select>
          </div>
          <label className="filter-date">
            Desde
            <input type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)} />
          </label>
          <label className="filter-date">
            Hasta
            <input type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)} />
          </label>
          <button type="button" className="btn-cancel" onClick={() => { setFilterSupplier(''); setFilterFrom(''); setFilterTo(''); }}>
            Limpiar filtros
          </button>
          <div className="filter-stats-badge">
            {filteredEntries.length} entradas · ${filteredTotal.toFixed(2)}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Proveedor</th>
                <th>Total</th>
                <th>Registrado por</th>
                <th>Detalle de productos</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '1.5rem' }}>
                    No hay entradas registradas.
                  </td>
                </tr>
              ) : (
                filteredEntries.map(entry => (
                  <tr key={entry.id}>
                    <td>#{entry.id}</td>
                    <td>{entry.entry_date}</td>
                    <td>{entry.supplier_name || 'Sin proveedor'}</td>
                    <td><strong>${Number(entry.total).toFixed(2)}</strong></td>
                    <td>{entry.registered_by || 'Sistema'}</td>
                    <td>
                      <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.9rem' }}>
                        {entry.items && entry.items.map(item => (
                          <li key={item.id}>
                            {item.product_name} ({item.quantity} pzas @ ${Number(item.unit_cost).toFixed(2)})
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
