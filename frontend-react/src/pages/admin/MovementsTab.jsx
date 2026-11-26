import { useState, useMemo } from 'react';

export default function MovementsTab({ movements }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const filteredMovements = useMemo(() => {
    return movements.filter(mov => {
      const matchesSearch = !searchTerm ||
        (mov.product_name && mov.product_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (mov.code && mov.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (mov.reason && mov.reason.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (mov.user_name && mov.user_name.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = !typeFilter || mov.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [movements, searchTerm, typeFilter]);

  const getTypeBadge = type => {
    switch (type) {
      case 'entry':
        return <span className="badge" style={{ backgroundColor: '#2ecc71', color: '#fff' }}>Entrada</span>;
      case 'sale':
        return <span className="badge" style={{ backgroundColor: '#3498db', color: '#fff' }}>Venta</span>;
      case 'adjustment':
        return <span className="badge" style={{ backgroundColor: '#e67e22', color: '#fff' }}>Ajuste</span>;
      case 'return':
        return <span className="badge" style={{ backgroundColor: '#e74c3c', color: '#fff' }}>Devolución</span>;
      default:
        return <span className="badge">{type}</span>;
    }
  };

  return (
    <section>
      <h2>Historial de Movimientos de Inventario (Kardex)</h2>
      <div className="admin-card">
        <p style={{ color: '#666', fontSize: '0.95rem' }}>
          Registro de auditoría de todas las entradas, salidas por venta, ajustes de stock y mermas.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
          <label style={{ flex: '1', minWidth: '220px' }}>
            Buscar por producto, código, usuario o motivo:
            <input
              type="search"
              placeholder="Ej. Paleta, admin, merma..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </label>
          <label style={{ minWidth: '180px' }}>
            Filtrar por tipo de movimiento:
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="">Todos los tipos</option>
              <option value="entry">Entradas</option>
              <option value="sale">Ventas</option>
              <option value="adjustment">Ajustes</option>
              <option value="return">Devoluciones</option>
            </select>
          </label>
          <span style={{ fontSize: '0.9rem', color: '#666', marginTop: '1.2rem' }}>
            Mostrando {filteredMovements.length} de {movements.length} movimientos
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>Código</th>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Stock anterior</th>
                <th>Stock resultante</th>
                <th>Motivo / Referencia</th>
                <th>Responsable</th>
              </tr>
            </thead>
            <tbody>
              {filteredMovements.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '1.5rem', color: '#888' }}>
                    No se encontraron movimientos registrados con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredMovements.map(mov => (
                  <tr key={mov.id}>
                    <td><small>{mov.created_at ? mov.created_at.replace('T', ' ').slice(0, 19) : '-'}</small></td>
                    <td><code>{mov.code || '-'}</code></td>
                    <td><strong>{mov.product_name}</strong></td>
                    <td>{getTypeBadge(mov.type)}</td>
                    <td>
                      <strong style={{ color: mov.quantity > 0 ? '#27ae60' : '#c0392b' }}>
                        {mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity}
                      </strong>
                    </td>
                    <td>{mov.previous_stock}</td>
                    <td><strong>{mov.new_stock}</strong></td>
                    <td>{mov.reason || '-'}</td>
                    <td>{mov.user_name || 'Sistema / POS'}</td>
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
