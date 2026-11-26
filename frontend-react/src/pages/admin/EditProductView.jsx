import { useRef, useState } from 'react';

export default function EditProductView({
  productForm,
  setProductForm,
  categoriesList,
  saveProduct,
  onBack,
  api
}) {
  const [uploading, setUploading] = useState(false);
  const [showLargeImage, setShowLargeImage] = useState(false);
  const fileInputRef = useRef(null);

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

  return (
    <div className="admin-edit-view">
      <div className="admin-edit-header">
        <button type="button" className="button secondary" onClick={onBack}>
          ← Regresar al catálogo
        </button>
        <div style={{ marginTop: '12px' }}>
          <h2>Editar Producto: <span style={{ color: 'var(--rosa)' }}>{productForm.name || 'Sin nombre'}</span></h2>
          <p style={{ color: '#666', margin: '4px 0 0 0' }}>
            Modifica los detalles, precios, existencias y fotos de este artículo.
          </p>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: '20px' }}>
        <form className="admin-form-grid" onSubmit={saveProduct}>
          <div className="form-group">
            <label>Código de producto</label>
            <input
              value={productForm.code}
              onChange={e => setProductForm({ ...productForm, code: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Categoría</label>
            <select
              value={productForm.category_id}
              onChange={e => setProductForm({ ...productForm, category_id: e.target.value })}
              required
            >
              <option value="">Seleccionar categoría...</option>
              {categoriesList.map(category => (
                <option value={category.id} key={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Nombre del producto</label>
            <input
              value={productForm.name}
              onChange={e => setProductForm({ ...productForm, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Unidad de medida</label>
            <input
              value={productForm.unit}
              onChange={e => setProductForm({ ...productForm, unit: e.target.value })}
              placeholder="pieza, paquete, caja, etc."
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
            <button type="button" className="btn-cancel" onClick={onBack}>
              ✕ Cancelar y Regresar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
