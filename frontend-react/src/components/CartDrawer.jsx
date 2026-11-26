import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function CartDrawer({ open, onClose }) {
  const {
    items,
    changeQuantity,
    removeItem,
    subtotal,
    cartNotice
  } = useCart();
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusableElements = panelRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [open, onClose]);

  return (
    <div className={`cart-drawer-layer${open ? ' open' : ''}`} aria-hidden={!open}>
      <button
        className="cart-drawer-scrim"
        type="button"
        aria-label="Cerrar carrito"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <aside
        id="cart-drawer"
        ref={panelRef}
        className="cart-drawer"
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-labelledby="cart-drawer-title"
        aria-hidden={!open}
      >
        <header className="cart-drawer-header">
          <h2 id="cart-drawer-title">Tu carrito</h2>
          <button
            ref={closeButtonRef}
            className="cart-drawer-close"
            type="button"
            aria-label="Cerrar carrito"
            tabIndex={open ? 0 : -1}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer-empty">
            <p>Tu carrito está vacío.</p>
            <button className="button secondary" type="button" onClick={onClose}>
              Seguir comprando
            </button>
          </div>
        ) : (
          <>
            {cartNotice && <p className="notice" role="alert">{cartNotice}</p>}
            <div className="cart-drawer-items">
              {items.map(item => (
                <article className="cart-drawer-item" key={item.id}>
                  {item.image
                    ? <img src={`/${item.image.replace(/^\/+/, '')}`} alt="" />
                    : <span className="product-placeholder" aria-hidden="true">🍬</span>}
                  <div className="cart-drawer-item-info">
                    <h3>{item.name}</h3>
                    <p>${Number(item.sale_price).toFixed(2)} c/u</p>
                    <div className="quantity-controls">
                      <button
                        type="button"
                        aria-label={`Quitar una unidad de ${item.name}`}
                        onClick={() => changeQuantity(item.id, -1)}
                      >
                        −
                      </button>
                      <strong>{item.quantity}</strong>
                      <button
                        type="button"
                        aria-label={`Agregar una unidad de ${item.name}`}
                        disabled={!Number.isInteger(Number(item.stock)) || item.quantity >= Number(item.stock)}
                        onClick={() => changeQuantity(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    className="cart-drawer-remove"
                    type="button"
                    aria-label={`Eliminar ${item.name} del carrito`}
                    onClick={() => removeItem(item.id)}
                  >
                    ×
                  </button>
                </article>
              ))}
            </div>
            <footer className="cart-drawer-footer">
              <div className="cart-drawer-total">
                <span>Subtotal</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>
              <NavLink className="button primary" to="/checkout" onClick={onClose}>
                Continuar compra
              </NavLink>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
