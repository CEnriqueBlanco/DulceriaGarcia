import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import CartDrawer from './CartDrawer.jsx';
import ContactWidget from './ContactWidget.jsx';

export default function SiteLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const {
    count,
    cartOpen,
    openCart,
    closeCart,
    toast,
    dismissToast
  } = useCart();

  return (
    <>
      <header className="site-header">
        <button className="menu-button" type="button" aria-label="Abrir menú" onClick={() => setMenuOpen(true)}>☰</button>
        <NavLink className="brand" to="/">
          DULCERÍA <img src="/img/logo.png" alt="" /> GARCÍA
        </NavLink>
        <button
          className="cart-button"
          type="button"
          aria-label={`Abrir carrito con ${count} productos`}
          aria-expanded={cartOpen}
          aria-controls="cart-drawer"
          onClick={openCart}
        >
          <span className="cart-icon">🛒</span>
          {count > 0 && <span className="cart-count">{count}</span>}
        </button>
      </header>

      {menuOpen && <button className="menu-backdrop" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)} />}
      <aside className={`side-menu ${menuOpen ? 'open' : ''}`}>
        <button className="menu-close" type="button" onClick={() => setMenuOpen(false)}>×</button>
        <nav>
          <NavLink to="/" onClick={() => setMenuOpen(false)}>INICIO</NavLink>
          <NavLink to="/botanas" onClick={() => setMenuOpen(false)}>BOTANAS</NavLink>
          <NavLink to="/desechables" onClick={() => setMenuOpen(false)}>DESECHABLES</NavLink>
          <NavLink to="/fiestas" onClick={() => setMenuOpen(false)}>FIESTAS</NavLink>
          <NavLink to="/dulces" onClick={() => setMenuOpen(false)}>DULCES</NavLink>
          <NavLink to="/acerca-de" onClick={() => setMenuOpen(false)}>ACERCA DE...</NavLink>
          <NavLink to="/preguntas" onClick={() => setMenuOpen(false)}>PREGUNTAS FRECUENTES</NavLink>
          <NavLink to="/login" onClick={() => setMenuOpen(false)}>ADMINISTRACIÓN</NavLink>
        </nav>
      </aside>

      <main>{children}</main>

      <footer className="site-footer">
        <div>
          <img src="/img/logoE.png" alt="Dulcería García" />
          <h2>Dirección</h2>
          <p>Sierra de San Bernardino #214</p>
          <p>Cumbres, 20175 Aguascalientes, Ags.</p>
        </div>
        <div>
          <p>Dulcería García</p>
          <p>Todos los derechos reservados</p>
        </div>
        <div className="footer-links">
          <NavLink to="/preguntas" aria-label="Preguntas frecuentes">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
          </NavLink>
          <a href="mailto:guilleldelunasanchez@gmail.com" aria-label="Correo electrónico">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </a>
          <a href="https://wa.me/4491915358" target="_blank" rel="noreferrer" aria-label="WhatsApp">
            <svg className="footer-whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21Z" />
              <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
            </svg>
          </a>
          <a href="https://www.facebook.com/share/18j1ugXpBQaHa6aS/" target="_blank" rel="noreferrer" aria-label="Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 10v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3V3h-3a5 5 0 0 0-5 5v2H7Z" />
            </svg>
          </a>
        </div>
      </footer>

      <ContactWidget />
      <CartDrawer open={cartOpen} onClose={closeCart} />
      {toast && (
        <div className="cart-toast" key={toast.id} role="status" aria-live="polite" aria-atomic="true">
          <span className="cart-toast-icon" aria-hidden="true">🛒</span>
          <div className="cart-toast-content">
              <strong>{toast.type === 'error' ? 'No se pudo agregar' : 'Agregado al carrito'}</strong>
            <span>{toast.productName}</span>
              {toast.message
                ? <span>{toast.message}</span>
                : <span>${toast.salePrice.toFixed(2)}</span>}
          </div>
          <button
            className="cart-toast-close"
            type="button"
            aria-label="Cerrar notificación"
            onClick={dismissToast}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
