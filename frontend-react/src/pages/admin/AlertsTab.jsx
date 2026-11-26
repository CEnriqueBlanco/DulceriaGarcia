export default function AlertsTab({ alerts }) {
  return (
    <section>
      <h2>Alertas de stock mínimo</h2>
      <div className="admin-card">
        {alerts.length
          ? alerts.map(product => (
            <p className="stock-alert" key={product.id}>
              <strong>{product.name}</strong> — existencia {product.stock}, mínimo {product.minimum_stock}
            </p>
          ))
          : <p>No hay productos críticos.</p>}
      </div>
    </section>
  );
}
