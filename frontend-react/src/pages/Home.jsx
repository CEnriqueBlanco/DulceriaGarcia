import { NavLink } from 'react-router-dom';
import categories from '../data/categories.js';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-badge">Dulcería García · Desde siempre en tu barrio</span>
          <h1>Dulces, botanas y fiestas<br /><em>con sabor a celebración</em></h1>
          <p>Todo lo que necesitas para tu palomitero, tu mesa de dulces y tu próxima reunión, en un solo lugar.</p>
          <div className="hero-actions">
            <a className="button primary" href="#categorias">Ver categorías</a>
            <NavLink className="button secondary" to="/carrito">Ir al carrito</NavLink>
          </div>
        </div>
        <img src="/img/FondoD.jpg" alt="Ambiente de Dulcería García" />
      </section>
      <section id="categorias" className="section">
        <h2>NUESTRAS CATEGORÍAS</h2>
        <div className="category-grid">
          {categories.map(category => (
            <NavLink key={category.slug} to={`/${category.slug}`} className="category-card">
              <img src={category.image} alt={category.name} />
              <h3>{category.name}</h3>
            </NavLink>
          ))}
        </div>
      </section>
      <section className="location">
        <h2>Nos ubicamos en</h2>
        <iframe
          title="Ubicación de Dulcería García"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3701.626982182902!2d-102.25604519999999!3d21.9104354!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8429ee2838fd8ecf%3A0xf7cc9e983e4bb194!2zRHVsY2Vyw61hIEdhcmPDrWE!5e0!3m2!1ses-419!2smx!4v1728320892764!5m2!1ses-419!2smx"
          loading="lazy"
        />
        <a className="button primary" href="https://maps.app.goo.gl/jGNjhYKAjbCdN5hr8" target="_blank" rel="noreferrer">
          📍 Cómo llegar
        </a>
      </section>
    </>
  );
}
