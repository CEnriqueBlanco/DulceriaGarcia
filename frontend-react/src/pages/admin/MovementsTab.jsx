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
        return <span className="movement-badge movement-entry">Entrada</span>;
      case 'sale':
        return <span className="movement-badge movement-sale">Venta</span>;
      case 'adjustment':
        return <span className="movement-badge movement-adjustment">Ajuste</span>;
      case 'return':
        return <span className="movement-badge movement-return">Devolución</span>;
      default:
        return <span className="badge">{type}</span>;
    }
  };

  return (
    <section>
      <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Historial de Movimientos (Kardex)</h2>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '0.95rem' }}>
            Registro de auditoría de todas las entradas, salidas por venta, ajustes de stock y mermas.
          </p>
        </div>
        <div className="filter-stats-badge">
          {filteredMovements.length} de {movements.length} movimientos
        </div>
      </div>

      <div className="admin-card">
        {/* FILTROS Y BÚSQUEDA */}
        <div className="admin-filter-bar">
          <div className="filter-input-wrap">
            <span className="filter-icon">🔍</span>
            <input
              type="search"
              placeholder="Buscar por producto, código, usuario o motivo..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-select-wrap">
            <span className="filter-icon">🔄</span>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="">Todos los tipos</option>
              <option value="entry">Entradas</option>
              <option value="sale">Ventas</option>
              <option value="adjustment">Ajustes</option>
              <option value="return">Devoluciones</option>
            </select>
          </div>
        </div>

        {/* TABLA DE MOVIMIENTOS */}
        <div className="table-wrap admin-styled-table">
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
