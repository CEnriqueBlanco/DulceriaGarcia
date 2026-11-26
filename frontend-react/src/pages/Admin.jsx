import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import SiteLayout from '../components/SiteLayout.jsx';
import AlertsTab from './admin/AlertsTab.jsx';
import BackupTab from './admin/BackupTab.jsx';
import EntriesTab from './admin/EntriesTab.jsx';
import InventoryTab from './admin/InventoryTab.jsx';
import MovementsTab from './admin/MovementsTab.jsx';
import ProductsTab from './admin/ProductsTab.jsx';
import ReportsTab from './admin/ReportsTab.jsx';
import SuppliersTab from './admin/SuppliersTab.jsx';
import UsersTab from './admin/UsersTab.jsx';

const createEmptyProductForm = () => ({
  id: '', code: '', name: '', category_id: '', unit: 'pieza', purchase_price: '',
  sale_price: '', stock: 0, minimum_stock: 0, image: ''
});

const createEmptyUserForm = () => ({
  id: '', name: '', username: '', password: '', role: 'cashier'
});

export function AdminGuard({ children }) {
  const token = localStorage.getItem('dg_token');
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('dg_user'));
    } catch {
      return null;
    }
  }, []);
  if (!token || !user) return <Navigate to="/login" replace />;
  return children;
}

export default function Admin() {
  const navigate = useNavigate();
  const token = localStorage.getItem('dg_token');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dg_user')) || {};
    } catch {
      return {};
    }
  });
  const [tab, setTab] = useState('products');
  const [categoriesList, setCategoriesList] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [entries, setEntries] = useState([]);
  const [movements, setMovements] = useState([]);
  const [users, setUsers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [message, setMessage] = useState('');
  const [supplierForm, setSupplierForm] = useState({ id: '', name: '', contact_name: '', phone: '', email: '', notes: '', product_ids: [] });
  const [productForm, setProductForm] = useState(createEmptyProductForm);
  const [entryForm, setEntryForm] = useState({ supplier_name: '', entry_date: new Date().toISOString().slice(0, 10) });
  const [adjustment, setAdjustment] = useState({ product_id: '', quantity: 0, reason: '' });
  const [userForm, setUserForm] = useState(createEmptyUserForm);

  const api = async (path, options = {}) => {
    const response = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Error en la operación.');
    return data;
  };

  const load = async () => {
    try {
      const [categoryData, productData, inventoryData, entryData, movementData, userData, alertData, supplierData] = await Promise.all([
        api('/api/categories'),
        api('/api/admin/products'),
        api('/api/inventory'),
        api('/api/inventory/entries'),
        api('/api/inventory/movements'),
        api('/api/users'),
        api('/api/inventory/alerts'),
        api('/api/suppliers')
      ]);
      setCategoriesList(categoryData);
      setProducts(productData);
      setInventory(inventoryData);
      setEntries(entryData);
      setMovements(movementData);
      setUsers(userData);
      setSuppliers(supplierData);
      setAlerts(alertData);
    } catch (error) {
      if (error.message.includes('sesión') || error.message.includes('Sesión')) {
        localStorage.removeItem('dg_token');
        localStorage.removeItem('dg_user');
        navigate('/login');
      }
      setMessage(error.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveProduct = async event => {
    event.preventDefault();
    setMessage('');
    try {
      const body = { ...productForm, category_id: Number(productForm.category_id) };
      await api(productForm.id ? `/api/products/${productForm.id}` : '/api/products', {
        method: productForm.id ? 'PUT' : 'POST',
        body: JSON.stringify(body)
      });
      setProductForm(createEmptyProductForm());
      setMessage('Producto guardado correctamente.');
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const editProduct = product => setProductForm({
    id: product.id,
    code: product.code,
    name: product.name,
    category_id: product.category_id,
    unit: product.unit,
    purchase_price: product.purchase_price,
    sale_price: product.sale_price,
    stock: product.stock,
    minimum_stock: product.minimum_stock,
    image: product.image || ''
  });
  const clearProductForm = () => setProductForm(createEmptyProductForm());

  const toggleProduct = async product => {
    await api(`/api/products/${product.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !product.active })
    });
    await load();
  };

  const saveAdjustment = async event => {
    event.preventDefault();
    try {
      await api('/api/inventory/adjustments', { method: 'POST', body: JSON.stringify(adjustment) });
      setAdjustment({ product_id: '', quantity: 0, reason: '' });
      setMessage('Ajuste registrado correctamente.');
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const saveEntry = async payload => {
    try {
      await api('/api/inventory/entries', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setEntryForm({ supplier_name: '', entry_date: new Date().toISOString().slice(0, 10) });
      setMessage('Entrada de mercancía registrada exitosamente.');
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const saveUser = async event => {
    event.preventDefault();
    setMessage('');
    try {
      if (userForm.id) {
        const body = {
          name: userForm.name,
          role: userForm.role
        };
        if (userForm.password && userForm.password.trim()) {
          body.password = userForm.password;
        }
        await api(`/api/users/${userForm.id}`, { method: 'PATCH', body: JSON.stringify(body) });
        setMessage('Usuario actualizado correctamente.');
      } else {
        await api('/api/users', { method: 'POST', body: JSON.stringify(userForm) });
        setMessage('Usuario creado correctamente.');
      }
      setUserForm(createEmptyUserForm());
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const editUser = target => setUserForm({
    id: target.id,
    name: target.name,
    username: target.username,
    password: '',
    role: target.role
  });

  const clearUserForm = () => setUserForm(createEmptyUserForm());

  const emptySupplierForm = { id: '', name: '', contact_name: '', phone: '', email: '', notes: '', product_ids: [] };

  const saveSupplier = async event => {
    event.preventDefault();
    setMessage('');
    try {
      let savedId = supplierForm.id;
      if (supplierForm.id) {
        await api(`/api/suppliers/${supplierForm.id}`, { method: 'PUT', body: JSON.stringify(supplierForm) });
        setMessage('Proveedor actualizado correctamente.');
      } else {
        const created = await api('/api/suppliers', { method: 'POST', body: JSON.stringify(supplierForm) });
        savedId = created.id;
        setMessage('Proveedor registrado correctamente.');
      }
      if (Array.isArray(supplierForm.product_ids)) {
        await api(`/api/suppliers/${savedId}/products`, {
          method: 'PUT',
          body: JSON.stringify({ product_ids: supplierForm.product_ids })
        });
      }
      setSupplierForm({ ...emptySupplierForm });
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const editSupplier = async target => {
    let productIds = [];
    try {
      const products = await api(`/api/suppliers/${target.id}/products`);
      productIds = products.map(p => p.id);
    } catch {}
    setSupplierForm({
      id: target.id,
      name: target.name,
      contact_name: target.contact_name || '',
      phone: target.phone || '',
      email: target.email || '',
      notes: target.notes || '',
      product_ids: productIds
    });
  };

  const clearSupplierForm = () => setSupplierForm(emptySupplierForm);

  const toggleSupplier = async target => {
    try {
      await api(`/api/suppliers/${target.id}/status`, { method: 'PATCH' });
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const toggleUser = async target => {
    try {
      await api(`/api/users/${target.id}`, { method: 'PATCH', body: JSON.stringify({ active: !target.active }) });
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('dg_token');
    localStorage.removeItem('dg_user');
    navigate('/login');
  };

  return (
    <SiteLayout isAdmin={true} onToggleSidebar={() => setSidebarOpen(prev => !prev)}>
      <div className="admin-layout-wrapper">
        {/* BARRA LATERAL FIJA CONMUTABLE */}
        {sidebarOpen && (
          <aside className="admin-sidebar">
            <div className="admin-sidebar-nav">
              {[
                ['products', 'PRODUCTOS'],
                ['inventory', 'INVENTARIO'],
                ['entries', 'ENTRADAS'],
                ['movements', 'MOVIMIENTOS'],
                ['users', 'USUARIOS'],
                ['suppliers', 'PROVEEDORES'],
                ['reports', 'REPORTES'],
                ['backup', 'RESPALDOS'],
                ['alerts', 'ALERTAS']
              ].map(([id, label]) => (
                <button
                  type="button"
                  className={tab === id ? 'active' : ''}
                  onClick={() => setTab(id)}
                  key={id}
                >
                  <span>{label}</span>
                  {id === 'alerts' && alerts.length > 0 && (
                    <span className="nav-count">{alerts.length}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="admin-sidebar-footer">
              <div className="admin-user-profile">
                <strong>{user.name}</strong>
                <small>{user.role === 'admin' ? 'Administrador' : 'Cajero'}</small>
              </div>
              <button type="button" className="admin-sidebar-logout" onClick={logout}>
                CERRAR SESIÓN
              </button>
            </div>
          </aside>
        )}

        {/* CONTENIDO PRINCIPAL */}
        <main className="admin-main-content">
          {message && <p className="admin-message">{message}</p>}

          {tab === 'products' && <ProductsTab
            categoriesList={categoriesList}
            products={products}
            productForm={productForm}
            setProductForm={setProductForm}
            saveProduct={saveProduct}
            clearProductForm={clearProductForm}
            editProduct={editProduct}
            toggleProduct={toggleProduct}
            api={api}
            refreshCategories={load}
          />}
          {tab === 'inventory' && <InventoryTab
            inventory={inventory}
            adjustment={adjustment}
            setAdjustment={setAdjustment}
            saveAdjustment={saveAdjustment}
          />}
          {tab === 'entries' && <EntriesTab
            inventory={inventory}
            entries={entries}
            entryForm={entryForm}
            setEntryForm={setEntryForm}
            saveEntry={saveEntry}
          />}
          {tab === 'movements' && <MovementsTab movements={movements} />}
          {tab === 'users' && <UsersTab
            users={users}
            userForm={userForm}
            setUserForm={setUserForm}
            saveUser={saveUser}
            clearUserForm={clearUserForm}
            editUser={editUser}
            toggleUser={toggleUser}
          />}
          {tab === 'suppliers' && <SuppliersTab
            suppliers={suppliers}
            products={products}
            supplierForm={supplierForm}
            setSupplierForm={setSupplierForm}
            saveSupplier={saveSupplier}
            clearSupplierForm={clearSupplierForm}
            editSupplier={editSupplier}
            toggleSupplier={toggleSupplier}
            api={api}
          />}
          {tab === 'reports' && <ReportsTab api={api} />}
          {tab === 'backup' && <BackupTab api={api} />}
          {tab === 'alerts' && <AlertsTab alerts={alerts} />}
        </main>
      </div>
    </SiteLayout>
  );
}
