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
  const [payment, setPayment] = useState('');
  const [paymentError, setPaymentError] = useState('');

  const paymentAmount = Number(payment);
  const hasPayment = payment.trim() !== '' && Number.isFinite(paymentAmount) && paymentAmount > 0;
  const change = hasPayment ? paymentAmount - subtotal : null;
  const paymentInvalid = hasPayment && paymentAmount < subtotal;

  const confirmOrder = async () => {
    setProcessing(true);
    setError('');
    setPaymentError('');
    if (hasPayment && paymentAmount < subtotal) {
      setPaymentError('El efectivo recibido es menor al total de la compra.');
      setProcessing(false);
      return;
    }
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(item => ({ product_id: item.id, quantity: item.quantity })),
          ...(hasPayment ? { payment: paymentAmount, payment_method: 'efectivo' } : {})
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
          <h1>{order.status === 'completed' ? '¡Compra registrada!' : 'Pedido recibido'}</h1>
          {order.status === 'completed' ? (
            <p>Tu venta #{order.id} fue registrada correctamente.</p>
          ) : (
            <p>Tu pedido #{order.id} quedó pendiente de confirmación.</p>
          )}

          {/* TICKET / COMPROBANTE (HU-05) */}
          <div className="checkout-ticket" id="sale-ticket">
            <div className="ticket-header">
              <img className="ticket-logo" src="/img/logo.png" alt="Dulcería García" />
              <strong>DULCERÍA GARCÍA</strong>
              <small>Sierra de San Bernardino #214</small>
              <small>Cumbres, 20175 Aguascalientes, Ags.</small>
              <small>Tel. (449) 191 5358</small>
              <small>Comprobante de {order.status === 'completed' ? 'venta' : 'pedido'} #{order.id}</small>
              <small>{new Date().toLocaleString('es-MX')}</small>
            </div>
            <div className="ticket-body">
              {(order.items || []).map(item => (
                <div className="ticket-line" key={item.product_id}>
                  <span>{item.quantity} × {item.product_name}</span>
                  <strong>${Number(item.line_total ?? (item.unit_price * item.quantity)).toFixed(2)}</strong>
                </div>
              ))}
            </div>
            <div className="ticket-totals">
              <div><span>Total</span><strong>${Number(order.total).toFixed(2)}</strong></div>
              {order.status === 'completed' && (
                <>
                  <div><span>Efectivo recibido</span><strong>${Number(order.payment).toFixed(2)}</strong></div>
                  <div className="ticket-change"><span>Cambio</span><strong>${Number(order.change_due).toFixed(2)}</strong></div>
                </>
              )}
            </div>
            <div className="ticket-footer">
              <small>Atendió: Tienda en línea</small>
              <small>¡Gracias por su compra!</small>
              {order.status !== 'completed' && <small>Pago pendiente de confirmación en tienda.</small>}
            </div>
          </div>

          <div className="checkout-actions">
            <button type="button" className="button secondary" onClick={() => window.print()}>
              🖨️ Imprimir ticket
            </button>
            <NavLink className="button primary" to="/">Volver a la tienda</NavLink>
          </div>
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

        {/* PAGO EN EFECTIVO Y CAMBIO (HU-03) */}
        <div className="checkout-payment">
          <label>
            Efectivo recibido (opcional)
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="Ej. 100.00"
              value={payment}
              onChange={e => { setPayment(e.target.value); setPaymentError(''); }}
            />
          </label>
          {paymentInvalid && <p className="form-error" role="alert">El efectivo recibido es menor al total (${subtotal.toFixed(2)}).</p>}
          {hasPayment && !paymentInvalid && (
            <div className="checkout-change">
              <span>Cambio a entregar:</span>
              <strong>${change.toFixed(2)}</strong>
            </div>
          )}
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {paymentError && <p className="form-error" role="alert">{paymentError}</p>}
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
