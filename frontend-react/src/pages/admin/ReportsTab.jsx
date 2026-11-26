import { useEffect, useState } from 'react';

const PERIODS = [
  ['day', 'Hoy'],
  ['week', 'Esta semana'],
  ['month', 'Este mes']
];

export default function ReportsTab({ api }) {
  const [period, setPeriod] = useState('day');
  const [sales, setSales] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadReport = async () => {
      setLoading(true);
      setError('');
      try {
        const [reportData, topData] = await Promise.all([
          api(`/api/reports/sales?period=${period}`),
          api(`/api/reports/top-products?period=${period}`)
        ]);
        if (cancelled) return;
        setSales(reportData);
        setTopProducts(topData);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadReport();
    return () => { cancelled = true; };
  }, [period, api]);

  const totals = sales?.totals ?? { orders_count: 0, revenue: 0, cost: 0, profit: 0 };
  const margin = totals.revenue > 0 ? (totals.profit / totals.revenue) * 100 : 0;

  const periodLabel = PERIODS.find(([value]) => value === period)?.[1] ?? period;

  const exportCsv = () => {
    const generated = new Date().toLocaleString('es-MX');
    const lines = [
      'Reporte de ventas y ganancias - Dulcería García',
      `Periodo: ${periodLabel}`,`Fecha de generación: ${generated}`,
      '',
      'Indicadores',
      `Ventas completadas,${totals.orders_count}`,
      `Ingresos,$${Number(totals.revenue).toFixed(2)}`,
      `Costo de mercancía,$${Number(totals.cost).toFixed(2)}`,
      `Ganancia,$${Number(totals.profit).toFixed(2)}`,
      '',
      'Cobros por método de pago',
      'Método,Ventas,Total',
      ...((sales?.byMethod ?? []).map(m => `${m.method},${m.sales_count},$${Number(m.total).toFixed(2)}`)),
      '',
      'Productos más vendidos',
      '#,Producto,Código,Unidades vendidas,Ingresos,Ganancia',
      ...topProducts.map((p, i) => `${i + 1},${p.name},${p.code},${p.units_sold},$${Number(p.revenue).toFixed(2)},$${Number(p.profit).toFixed(2)}`),
      '',
      'Ventas del periodo',
      'Folio,Fecha,Artículos,Unidades,Total,Efectivo,Cambio',
      ...((sales?.sales ?? []).map(s => [s.id, s.created_at, s.items_count, s.units_sold, s.total, s.payment ?? '', s.change_due ?? ''].join(',')))
    ];
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte-ventas-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <section className="reports-print-area">
      <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Reportes de Ventas y Ganancias</h2>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '0.95rem' }}>
            Consulta el desempeño del negocio por día, semana o mes.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="pos-bar-btn" onClick={() => window.print()}>
            🖨️ Imprimir reporte
          </button>
          <button type="button" className="pos-bar-btn" onClick={exportCsv}>
            ⬇️ Exportar CSV
          </button>
          <div className="filter-select-wrap" style={{ minWidth: '190px' }}>
            <span className="filter-icon">📅</span>
            <select value={period} onChange={e => setPeriod(e.target.value)}>
              {PERIODS.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* CABECERA DE IMPRESIÓN (visible solo al imprimir) */}
      <div className="report-print-header">
        <strong>DULCERÍA GARCÍA — Reporte de ventas y ganancias</strong>
        <small>Periodo: {periodLabel} · Generado: {new Date().toLocaleString('es-MX')}</small>
      </div>

      {error && <p className="admin-message">{error}</p>}

      {/* TARJETAS DE INDICADORES */}
      <div className="reports-kpi-grid">
        <div className="report-kpi-card">
          <small>Ventas completadas</small>
          <strong>{totals.orders_count}</strong>
        </div>
        <div className="report-kpi-card">
          <small>Ingresos</small>
          <strong>${Number(totals.revenue).toFixed(2)}</strong>
        </div>
        <div className="report-kpi-card">
          <small>Costo de mercancía</small>
          <strong>${Number(totals.cost).toFixed(2)}</strong>
        </div>
        <div className="report-kpi-card kpi-profit">
          <small>Ganancia</small>
          <strong>${Number(totals.profit).toFixed(2)}</strong>
          <small className="kpi-margin">Margen: {margin.toFixed(1)}%</small>
        </div>
      </div>

      <div className="admin-card">
        {/* DESGLOSE POR MÉTODO DE PAGO (HU-15) */}
        <h3 style={{ marginTop: 0 }}>💳 Cobros por método de pago</h3>
        <div className="reports-kpi-grid">
          {(!sales || sales.byMethod.length === 0) && (
            <div className="report-kpi-card"><small>Sin cobros en este periodo</small><strong>—</strong></div>
          )}
          {(sales?.byMethod ?? []).map(method => (
            <div className="report-kpi-card" key={method.method}>
              <small>{method.method === 'efectivo' ? '💵 Efectivo' : method.method === 'tarjeta' ? '💳 Tarjeta' : method.method === 'transferencia' ? '🏦 Transferencia' : method.method}</small>
              <strong>${Number(method.total).toFixed(2)}</strong>
              <small className="kpi-margin">{method.sales_count} venta(s)</small>
            </div>
          ))}
        </div>

        <hr style={{ margin: '1.5rem 0', borderColor: 'rgba(248,28,156,.14)' }} />

        {/* PRODUCTOS MÁS VENDIDOS (HU-08) */}
        <h3 style={{ marginTop: 0 }}>🏆 Productos más vendidos</h3>
        <div className="table-wrap admin-styled-table">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Producto</th>
                <th>Código</th>
                <th>Unidades vendidas</th>
                <th>Ingresos</th>
                <th>Ganancia</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                    Aún no hay ventas registradas en este periodo.
                  </td>
                </tr>
              ) : (
                topProducts.map((product, index) => (
                  <tr key={product.name}>
                    <td><strong>{index + 1}</strong></td>
                    <td><strong>{product.name}</strong></td>
                    <td><code>{product.code || '—'}</code></td>
                    <td><strong>{product.units_sold}</strong></td>
                    <td>${Number(product.revenue).toFixed(2)}</td>
                    <td><strong style={{ color: '#27ae60' }}>${Number(product.profit).toFixed(2)}</strong></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <hr style={{ margin: '2rem 0 1.5rem', borderColor: 'rgba(248,28,156,.14)' }} />

        {/* LISTADO DE VENTAS */}
        <h3 style={{ marginTop: 0 }}>🧾 Ventas del periodo</h3>
        <div className="table-wrap admin-styled-table">
          <table>
            <thead>
              <tr>
                <th>Folio</th>
                <th>Fecha y hora</th>
                <th>Artículos</th>
                <th>Unidades</th>
                <th>Total</th>
                <th>Efectivo</th>
                <th>Cambio</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>Cargando…</td></tr>
              ) : !sales || sales.sales.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                    No hay ventas completadas en este periodo.
                  </td>
                </tr>
              ) : (
                sales.sales.map(sale => (
                  <tr key={sale.id}>
                    <td><code>#{sale.id}</code></td>
                    <td><small>{sale.created_at ? sale.created_at.replace('T', ' ').slice(0, 19) : '-'}</small></td>
                    <td>{sale.items_count}</td>
                    <td>{sale.units_sold}</td>
                    <td><strong>${Number(sale.total).toFixed(2)}</strong></td>
                    <td>{sale.payment !== null && sale.payment !== undefined ? `$${Number(sale.payment).toFixed(2)}` : '—'}</td>
                    <td>{sale.change_due !== null && sale.change_due !== undefined ? `$${Number(sale.change_due).toFixed(2)}` : '—'}</td>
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
