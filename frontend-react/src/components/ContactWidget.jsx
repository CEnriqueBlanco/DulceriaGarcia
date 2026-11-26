import { useState } from 'react';

export default function ContactWidget() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`floating-contact${collapsed ? ' collapsed' : ''}`} aria-label="Contacto">
      {!collapsed && (
        <>
          <h2>Contáctanos por:</h2>
          <div className="floating-contact-links">
            <a href="https://wa.me/4491915358" target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <svg className="contact-whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21Z" />
                <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
              </svg>
            </a>
            <a href="https://www.facebook.com/share/18j1ugXpBQaHa6aS/" target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg className="contact-facebook-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 10v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3V3h-3a5 5 0 0 0-5 5v2H7Z" />
              </svg>
            </a>
          </div>
        </>
      )}
      <button
        className="floating-contact-toggle"
        type="button"
        aria-label={collapsed ? 'Mostrar contacto' : 'Ocultar contacto'}
        aria-expanded={!collapsed}
        onClick={() => setCollapsed(value => !value)}
      >
        {collapsed ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 1 1 16.1-3.8Z" />
            <path d="M8 10h.01M12 10h.01M16 10h.01" />
          </svg>
        ) : '×'}
      </button>
    </aside>
  );
}
