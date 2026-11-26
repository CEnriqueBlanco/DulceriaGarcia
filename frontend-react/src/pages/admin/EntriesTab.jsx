export default function EntriesTab({ inventory, entries, entryForm, setEntryForm, saveEntry }) {
  return (
    <section>
      <h2>Entrada de mercancía</h2>
      <div className="admin-card">
        <form className="admin-grid" onSubmit={saveEntry}>
          <label>Proveedor<input value={entryForm.supplier_name} onChange={e => setEntryForm({ ...entryForm, supplier_name: e.target.value })} /></label>
          <label>Fecha<input type="date" value={entryForm.entry_date} onChange={e => setEntryForm({ ...entryForm, entry_date: e.target.value })} required /></label>
          <label>Producto<select value={entryForm.product_id} onChange={e => setEntryForm({ ...entryForm, product_id: e.target.value })} required>
            <option value="">Seleccionar</option>
            {inventory.map(product => <option value={product.id} key={product.id}>{product.code} - {product.name}</option>)}
          </select></label>
          <label>Cantidad<input type="number" min="1" value={entryForm.quantity} onChange={e => setEntryForm({ ...entryForm, quantity: e.target.value })} required /></label>
          <label>Costo unitario<input type="number" min="0" step="0.01" value={entryForm.unit_cost} onChange={e => setEntryForm({ ...entryForm, unit_cost: e.target.value })} required /></label>
          <button className="primary" type="submit">Registrar entrada</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Fecha</th><th>Proveedor</th><th>Producto</th><th>Cantidad</th><th>Costo</th></tr></thead>
            <tbody>{entries.flatMap(entry => entry.items.map(item => (
              <tr key={`${entry.id}-${item.id}`}>
                <td>{entry.entry_date}</td><td>{entry.supplier_name || '-'}</td><td>{item.product_name}</td>
                <td>{item.quantity}</td><td>${Number(item.unit_cost).toFixed(2)}</td>
              </tr>
            )))}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
