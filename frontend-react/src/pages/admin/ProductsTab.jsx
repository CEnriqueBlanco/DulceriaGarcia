import { useState, useMemo, useRef } from 'react';
import EditProductView from './EditProductView.jsx';

export default function ProductsTab({
  categoriesList,
  products,
  productForm,
  setProductForm,
  saveProduct,
  clearProductForm,
  editProduct,
  toggleProduct,
  api,
  refreshCategories
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [showCatModal, setShowCatModal] = useState(false);
  const [catError, setCatError] = useState('');
  const [catSuccess, setCatSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showLargeImage, setShowLargeImage] = useState(false);
  const fileInputRef = useRef(null);

  const isEditing = Boolean(productForm.id);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = !searchTerm ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || String(product.category_id) === String(selectedCategory);
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const handleCategoryChange = async categoryId => {
    setProductForm(prev => ({ ...prev, category_id: categoryId }));
    if (!productForm.id && categoryId) {
      try {
        const res = await api(`/api/products/next-code?category_id=${categoryId}`);
        if (res.code) {
          setProductForm(prev => ({ ...prev, code: res.code, category_id: categoryId }));
        }
      } catch (err) {
        console.error('Error generando código:', err);
      }
    }
  };

  const handleFileSelect = event => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona una imagen válida (JPG, PNG, WEBP, etc.)');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const uploadRes = await api('/api/upload', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            base64Data: reader.result
          })
        });
        if (uploadRes.imagePath) {
          setProductForm(prev => ({ ...prev, image: uploadRes.imagePath }));
        }
      } catch (e) {
        alert('Error al subir la imagen: ' + e.message);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCategory = async e => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCatError('');
    setCatSuccess('');
    try {
      const newCat = await api('/api/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCatName.trim() })
      });
      setCatSuccess(`¡Categoría "${newCat.name}" agregada con éxito!`);
      setNewCatName('');
      if (refreshCategories) await refreshCategories();
      handleCategoryChange(newCat.id);
      setTimeout(() => setShowCatModal(false), 1200);
    } catch (err) {
      setCatError(err.message);
    }
  };

  // SI ESTAMOS EN MODO EDICIÓN, SE MUESTRA EL COMPONENTE SEPARADO
  if (isEditing) {
    return (
      <EditProductView
        productForm={productForm}
        setProductForm={setProductForm}
        categoriesList={categoriesList}
        saveProduct={saveProduct}
        onBack={clearProductForm}
        api={api}
      />
    );
  }

  // SI NO ESTAMOS EDITANDO, SE MUESTRA LA VISTA HABITUAL DE ALTA Y LISTADO
  return (
    <section>
      <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Catálogo de Productos</h2>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '0.95rem' }}>
            Gestiona altas, precios, unidades e inventario del catálogo.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn-accent"
          onClick={() => { setShowCatModal(true); setCatError(''); setCatSuccess(''); }}
        >
          + Nueva Categoría
        </button>
      </div>

      {/* MODAL CREAR NUEVA CATEGORÍA */}
      {showCatModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Agregar Nueva Categoría</h3>
              <button
                type="button"
                onClick={() => setShowCatModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888' }}
              >
                ✕
              </button>
            </div>
            <p style={{ color: '#666', fontSize: '0.9rem', marginTop: '6px' }}>
              La categoría se creará en la base de datos y estará disponible de inmediato en la tienda y en caja.
            </p>
            <form onSubmit={handleCreateCategory}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>
                Nombre de la categoría:
              </label>
              <input
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                placeholder="Ej. Chocolates Finos, Globos, Gomitas..."
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
              {catError && <p className="form-error">{catError}</p>}
              {catSuccess && <p className="form-success">{catSuccess}</p>}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button type="button" className="btn-cancel" onClick={() => setShowCatModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="button primary" style={{ width: 'auto', margin: 0 }}>
                  Guardar Categoría
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FORMULARIO DE ALTA ESTILIZADO */}
      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>✨ Registrar Nuevo Producto</h3>
          <span style={{ fontSize: '0.85rem', color: '#888' }}>
            El código se autogenera según la categoría seleccionada
          </span>
        </div>

        <form className="admin-form-grid" onSubmit={saveProduct}>
          <div className="form-group">
            <label>Categoría</label>
            <select
              value={productForm.category_id}
              onChange={e => handleCategoryChange(e.target.value)}
              required
            >
              <option value="">Seleccionar categoría existente...</option>
              {categoriesList.map(category => (
                <option value={category.id} key={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Código de producto</label>
            <input
              value={productForm.code}
              onChange={e => setProductForm({ ...productForm, code: e.target.value })}
              placeholder="DG-DUL-0001 (Automático)"
              required
            />
          </div>

          <div className="form-group">
            <label>Nombre del producto</label>
            <input
              value={productForm.name}
              onChange={e => setProductForm({ ...productForm, name: e.target.value })}
              placeholder="Ej. Paleta Cochita gigante"
              required
            />
          </div>

          <div className="form-group">
            <label>Unidad de medida</label>
            <input
              value={productForm.unit}
              onChange={e => setProductForm({ ...productForm, unit: e.target.value })}
              placeholder="pieza, paquete, caja, bolsa..."
            />
          </div>

          <div className="form-group">
            <label>Precio de compra (Costo $)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={productForm.purchase_price}
              onChange={e => setProductForm({ ...productForm, purchase_price: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Precio de venta ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={productForm.sale_price}
              onChange={e => setProductForm({ ...productForm, sale_price: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Existencia actual (Stock)</label>
            <input
              type="number"
              min="0"
              value={productForm.stock}
              onChange={e => setProductForm({ ...productForm, stock: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Stock mínimo de alerta</label>
            <input
              type="number"
              min="0"
              value={productForm.minimum_stock}
              onChange={e => setProductForm({ ...productForm, minimum_stock: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Imagen del producto</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                value={productForm.image}
                onChange={e => setProductForm({ ...productForm, image: e.target.value })}
                placeholder="Ruta o selecciona desde tu equipo..."
                style={{ flex: 1 }}
              />
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*"
                onChange={handleFileSelect}
              />
              <button
                type="button"
                className="admin-btn-file"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? 'Cargando…' : '📁 Elegir archivo'}
              </button>
            </div>
            {productForm.image && (
              <div className="image-preview-card">
                <img
                  src={productForm.image.startsWith('http') || productForm.image.startsWith('/') ? productForm.image : `/${productForm.image}`}
                  alt="Vista previa del producto"
                  style={{ cursor: 'pointer', transition: 'transform 0.18s ease' }}
                  onClick={() => setShowLargeImage(true)}
                  onError={e => { e.target.style.display = 'none'; }}
                />
                <div className="image-preview-details">
                  <strong>Vista previa del producto</strong>
                  <code>{productForm.image}</code>
                </div>
              </div>
            )}
          </div>

          {/* MODAL / LIGHTBOX DE IMAGEN EN GRANDE */}
          {showLargeImage && (
            <div className="admin-modal-backdrop" onClick={() => setShowLargeImage(false)}>
              <div
                className="admin-modal"
                style={{ textAlign: 'center', width: 'min(550px, 92vw)', padding: '24px' }}
                onClick={e => e.stopPropagation()}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 style={{ margin: 0, color: 'var(--tinta)' }}>Vista en grande</h3>
                  <button
                    type="button"
                    onClick={() => setShowLargeImage(false)}
                    style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#888' }}
                  >
                    ✕
                  </button>
                </div>
                <img
                  src={productForm.image.startsWith('http') || productForm.image.startsWith('/') ? productForm.image : `/${productForm.image}`}
                  alt="Imagen en grande"
                  style={{ width: '100%', maxHeight: '420px', objectFit: 'contain', borderRadius: '16px', border: '1px solid #eee' }}
                />
                <button
                  type="button"
                  className="btn-cancel"
                  style={{ marginTop: '16px', width: '100%' }}
                  onClick={() => setShowLargeImage(false)}
                >
                  Cerrar vista
                </button>
              </div>
            </div>
          )}

          <div className="form-actions-full">
            <button className="button primary" type="submit">
              Guardar Cambios
            </button>
          </div>
        </form>

        <hr style={{ margin: '2rem 0 1.5rem', borderColor: 'rgba(248,28,156,.14)' }} />

        {/* FILTROS Y BÚSQUEDA REDISEÑADOS */}
        <div className="admin-filter-bar">
          <div className="filter-input-wrap">
            <span className="filter-icon">🔍</span>
            <input
              type="search"
              placeholder="Buscar por nombre o código..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-select-wrap">
            <span className="filter-icon">🏷️</span>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
            >
              <option value="">Todas las categorías ({categoriesList.length})</option>
              {categoriesList.map(cat => (
                <option value={cat.id} key={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-stats-badge">
            {filteredProducts.length} de {products.length} productos
          </div>
        </div>

        {/* TABLA DE PRODUCTOS */}
        <div className="table-wrap admin-styled-table">
          <table>
            <thead>
              <tr>
                <th>Foto</th>
                <th>Código</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Costo</th>
                <th>Venta</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '2.5rem', color: '#888' }}>
                    No se encontraron productos que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => (
                  <tr key={product.id}>
                    <td>
                      {product.image ? (
                        <img
                          src={product.image.startsWith('http') || product.image.startsWith('/') ? product.image : `/${product.image}`}
                          alt={product.name}
                          style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: '6px' }}
                          onError={e => { e.target.style.display = 'none'; }}
                        />
                      ) : (
                        <span style={{ fontSize: '20px' }}>🍬</span>
                      )}
                    </td>
                    <td><code>{product.code}</code></td>
                    <td><strong>{product.name}</strong></td>
                    <td><span className="category-pill">{product.category_name}</span></td>
                    <td>${Number(product.purchase_price).toFixed(2)}</td>
                    <td><strong style={{ color: 'var(--rosa)' }}>${Number(product.sale_price).toFixed(2)}</strong></td>
                    <td><strong>{product.stock}</strong></td>
                    <td>{product.minimum_stock}</td>
                    <td>
                      <span className={product.active ? 'badge' : 'badge low'}>
                        {product.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button type="button" className="action-btn-edit" onClick={() => editProduct(product)}>
                          Editar
                        </button>
                        <button
                          type="button"
                          className={product.active ? 'action-btn-toggle' : 'action-btn-activate'}
                          onClick={() => toggleProduct(product)}
                        >
                          {product.active ? 'Desactivar' : 'Activar'}
                        </button>
                      </div>
                    </td>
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
