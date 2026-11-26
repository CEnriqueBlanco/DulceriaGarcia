import { useEffect, useRef, useState } from 'react';

export default function FiestaPage() {
  const [piñata, setPiñata] = useState('');
  const [sent, setSent] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [error, setError] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const closeOnOutsideClick = event => {
      if (!dropdownRef.current?.contains(event.target)) setDropdownOpen(false);
    };
    const closeOnEscape = event => {
      if (event.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('click', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('click', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [dropdownOpen]);

  const submit = event => {
    event.preventDefault();
    if (!piñata) {
      setError('Selecciona una piñata para cotizar.');
      setSent(false);
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <section className="section information-page fiesta-page">
      <div className="page-banner">
        <span>Celebraciones a tu estilo</span>
        <h1>Piñatas para tu fiesta</h1>
        <p>Cuéntanos qué necesitas y selecciona una opción para cotizar.</p>
      </div>
      <form className="quote-form" onSubmit={submit}>
        <h2>Solicita una cotización</h2>
        <label>Nombre del cliente<input name="name" autoComplete="name" required /></label>
        <label>Teléfono<input name="phone" type="tel" autoComplete="tel" required /></label>
        <label>Correo electrónico<input name="email" type="email" autoComplete="email" required /></label>
        <label>Especificaciones<textarea name="details" rows="4" placeholder="Describe colores, tema o tamaño" required /></label>
        <div className="quote-dropdown-field" ref={dropdownRef}>
          <span className="quote-dropdown-label">Opción de piñata</span>
          <button
            className="quote-dropdown-button"
            type="button"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            aria-controls="piñata-options"
            onClick={() => setDropdownOpen(open => !open)}
          >
            <span>{piñata ? `Piñata $${piñata}` : 'Seleccionar piñata'}</span>
            <span className={`quote-dropdown-chevron${dropdownOpen ? ' open' : ''}`} aria-hidden="true">⌄</span>
          </button>
          {dropdownOpen && (
            <div className="quote-dropdown-options" id="piñata-options" role="listbox" aria-label="Opciones de piñata">
              {['90', '120', '200'].map(price => (
                <button
                  type="button"
                  role="option"
                  aria-selected={piñata === price}
                  className={piñata === price ? 'selected' : ''}
                  onClick={() => {
                    setPiñata(price);
                    setError('');
                    setDropdownOpen(false);
                  }}
                  key={price}
                >
                  Piñata ${price}
                </button>
              ))}
            </div>
          )}
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button primary" type="submit">Enviar solicitud</button>
        {sent && <p className="notice" role="status">Solicitud preparada. Para confirmar disponibilidad, contáctanos por teléfono o correo.</p>}
      </form>
    </section>
  );
}
