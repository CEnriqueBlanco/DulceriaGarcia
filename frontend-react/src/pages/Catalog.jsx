import { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import categories from '../data/categories.js';

export default function Catalog({ slug }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [subcategory, setSubcategory] = useState('Todas');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const { items: cartItems, addItem } = useCart();
  const category = categories.find(item => item.slug === slug);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    setSelectedProduct(null);
    fetch(`/api/products?category=${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'No se pudieron cargar los productos.');
        return data;
      })
      .then(data => setProducts(Array.isArray(data) ? data : Array.isArray(data.data) ? data.data : []))
      .catch(error => {
        if (error.name === 'AbortError') return;
        setProducts([]);
        setLoadError(error.message || 'No se pudieron cargar los productos.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    searchInputRef.current?.focus();
    const closeOnOutsideClick = event => {
      if (!searchContainerRef.current?.contains(event.target)) {
        setSearchOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('click', closeOnOutsideClick);
    return () => document.removeEventListener('click', closeOnOutsideClick);
  }, [searchOpen]);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    const closeOnEscape = event => {
      if (event.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedProduct]);

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter(product => {
      const matchesTerm = !term || product.name.toLowerCase().includes(term)
        || product.code?.toLowerCase().includes(term);
      const matchesCategory = subcategory === 'Todas' || (product.subcategory || 'Otros') === subcategory;
      return matchesTerm && matchesCategory;
    });
  }, [products, search, subcategory]);
  const subcategories = useMemo(
    () => ['Todas', ...new Set(products.map(product => product.subcategory || 'Otros'))],
    [products]
  );
  const toggleSearch = () => {
    if (searchOpen) {
      setSearch('');
      setSearchOpen(false);
    } else {
      setSearchOpen(true);
    }
  };

  return (
    <section className="section catalog-page">
      <div className="page-banner">
        <span>Categoría</span>
        <h1>{category?.name || 'Productos'}</h1>
        <p>Consulta precios y agrega tus productos favoritos al carrito.</p>
      </div>
      <div className="catalog-tools">
        <div className={`catalog-search${searchOpen ? ' open' : ''}`} ref={searchContainerRef}>
          <button
            className="catalog-search-toggle"
            type="button"
            aria-label={searchOpen ? 'Cerrar búsqueda' : 'Buscar productos'}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" />
            </svg>
          </button>
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Buscar en tienda"
            aria-label="Buscar productos"
            aria-hidden={!searchOpen}
            tabIndex={searchOpen ? 0 : -1}
          />
        </div>
      </div>
      {subcategories.length > 1 && (
        <div className="subcategory-filters" aria-label="Filtrar por subcategoría">
          {subcategories.map(item => (
            <button
              type="button"
              className={subcategory === item ? 'active' : ''}
              onClick={() => setSubcategory(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      {loading ? (
        <p>Cargando productos…</p>
      ) : loadError ? (
        <p className="catalog-error" role="alert">{loadError}</p>
      ) : visibleProducts.length === 0 ? (
        <div className="empty-state">No hay productos disponibles en esta categoría.</div>
      ) : (
        <div className="product-grid">
          {visibleProducts.map(product => {
            const quantityInCart = cartItems.find(item => item.id === product.id)?.quantity || 0;
            const canAdd = quantityInCart < product.stock;
            return (
              <article className="product-card" key={product.id}>
              <button
                className="product-detail-trigger"
                type="button"
                onClick={() => setSelectedProduct(product)}
                aria-haspopup="dialog"
                aria-label={`Ver detalles de ${product.name}`}
              >
                {product.image
                  ? <img src={`/${product.image.replace(/^\/+/, '')}`} alt="" />
                  : <span className="product-placeholder" aria-hidden="true">🍬</span>}
                <span className="product-detail-name">{product.name}</span>
                {product.description && <span className="product-detail-description">{product.description}</span>}
                <strong className="product-detail-price">${Number(product.sale_price).toFixed(2)}</strong>
                <small className="product-detail-stock">
                  {product.stock > 0 ? `${product.stock} disponibles` : 'Existencias por registrar'}
                </small>
              </button>
              <button type="button" onClick={() => addItem(product)} disabled={!canAdd}>
                {product.stock <= 0 ? 'Sin existencias' : canAdd ? 'Añadir al carrito' : 'Límite en el carrito'}
              </button>
              </article>
            );
          })}
        </div>
      )}
      {selectedProduct && (
        <div
          className="product-dialog-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setSelectedProduct(null);
          }}
        >
          <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title">
            <button
              className="product-dialog-close"
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Cerrar detalles"
            >
              ×
            </button>
            {selectedProduct.image && (
              <img
                className="product-dialog-image"
                src={`/${selectedProduct.image.replace(/^\/+/, '')}`}
                alt={selectedProduct.name}
              />
            )}
            <h2 id="product-dialog-title">{selectedProduct.name}</h2>
            <p>{selectedProduct.description || 'Sin descripción disponible.'}</p>
            <strong>${Number(selectedProduct.sale_price).toFixed(2)}</strong>
            <small>{selectedProduct.stock > 0 ? `${selectedProduct.stock} disponibles` : 'Existencias por registrar'}</small>
            <button
              className="button primary"
              type="button"
              disabled={
                selectedProduct.stock <= 0
                || (cartItems.find(item => item.id === selectedProduct.id)?.quantity || 0) >= selectedProduct.stock
              }
              onClick={() => {
                addItem(selectedProduct);
                setSelectedProduct(null);
              }}
            >
              {selectedProduct.stock <= 0
                ? 'Sin existencias'
                : (cartItems.find(item => item.id === selectedProduct.id)?.quantity || 0) >= selectedProduct.stock
                  ? 'Límite en el carrito'
                  : 'Añadir al carrito'}
            </button>
          </section>
        </div>
      )}
    </section>
  );
}
