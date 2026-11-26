import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export function CartPage() {
  const { items, changeQuantity, removeItem, subtotal, cartNotice } = useCart();

  return (
    <section className="section cart-page">
      <h1>Tu carrito</h1>
      {cartNotice && <p className="notice" role="alert">{cartNotice}</p>}
      {items.length === 0 ? (
        <div className="empty-state">Tu carrito está vacío.</div>
      ) : (
        <>
          <div className="cart-items">
            {items.map(item => (
              <article className="cart-item" key={item.id}>
                {item.image
                  ? <img src={`/${item.image.replace(/^\/+/, '')}`} alt={item.name} />
                  : <div className="product-placeholder">🍬</div>}
                <div><h3>{item.name}</h3><p>${Number(item.sale_price).toFixed(2)} c/u</p></div>
                <div className="quantity-controls">
                  <button type="button" onClick={() => changeQuantity(item.id, -1)}>−</button>
                  <strong>{item.quantity}</strong>
                  <button
                    type="button"
                    aria-label={`Agregar una unidad de ${item.name}`}
                    disabled={!Number.isInteger(Number(item.stock)) || item.quantity >= Number(item.stock)}
                    onClick={() => changeQuantity(item.id, 1)}
                  >
                    +
                  </button>
                  <button type="button" onClick={() => removeItem(item.id)}>Eliminar</button>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-summary">
            <span>Subtotal</span>
            <strong>${subtotal.toFixed(2)}</strong>
            <NavLink className="button primary" to="/checkout">Continuar compra</NavLink>
          </div>
        </>
      )}
    </section>
  );
}

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  const confirmOrder = async () => {
    setProcessing(true);
    setError('');
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({ product_id: item.id, quantity: item.quantity }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo registrar el pedido.');
      setOrder(data);
      clearCart();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setProcessing(false);
    }
  };

  if (order) {
    return (
      <section className="section checkout-page">
        <div className="checkout-card checkout-success" role="status">
          <span className="checkout-icon" aria-hidden="true">✓</span>
          <h1>Pedido recibido</h1>
          <p>Tu pedido #{order.id} quedó pendiente de confirmación.</p>
          <p>No se realizó ningún cobro en línea.</p>
          <NavLink className="button primary" to="/">Volver a la tienda</NavLink>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="section checkout-page">
        <div className="empty-state">
          No hay productos para confirmar. <NavLink to="/dulces">Volver al catálogo</NavLink>
        </div>
      </section>
    );
  }

  return (
    <section className="section checkout-page">
      <div className="checkout-card">
        <span className="hero-badge">Confirmación de pedido</span>
        <h1>Finaliza tu compra</h1>
        <p className="checkout-disclaimer">
          Este sitio no procesa pagos con tarjeta. Al confirmar, registramos el pedido y actualizamos las existencias; no ingreses ni compartas datos bancarios.
        </p>
        <div className="checkout-items">
          {items.map(item => (
            <div className="checkout-item" key={item.id}>
              <span>{item.name} × {item.quantity}</span>
              <strong>${(Number(item.sale_price) * item.quantity).toFixed(2)}</strong>
            </div>
          ))}
        </div>
        <div className="checkout-total"><span>Total</span><strong>${subtotal.toFixed(2)}</strong></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="checkout-actions">
          <NavLink className="button secondary" to="/carrito">Volver al carrito</NavLink>
          <button className="button primary" type="button" onClick={confirmOrder} disabled={processing}>
            {processing ? 'Registrando…' : 'Confirmar pedido'}
          </button>
        </div>
      </div>
    </section>
  );
}
