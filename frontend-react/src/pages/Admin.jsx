import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AlertsTab from './admin/AlertsTab.jsx';
import EntriesTab from './admin/EntriesTab.jsx';
import InventoryTab from './admin/InventoryTab.jsx';
import ProductsTab from './admin/ProductsTab.jsx';
import UsersTab from './admin/UsersTab.jsx';

const createEmptyProductForm = () => ({
  id: '', code: '', name: '', category_id: '', unit: 'pieza', purchase_price: '',
  sale_price: '', stock: 0, minimum_stock: 0, image: ''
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
  const [users, setUsers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [message, setMessage] = useState('');
  const [productForm, setProductForm] = useState(createEmptyProductForm);
  const [entryForm, setEntryForm] = useState({ supplier_name: '', entry_date: new Date().toISOString().slice(0, 10), product_id: '', quantity: 1, unit_cost: 0 });
  const [adjustment, setAdjustment] = useState({ product_id: '', quantity: 0, reason: '' });
  const [userForm, setUserForm] = useState({ name: '', username: '', password: '', role: 'cashier' });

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
      const [categoryData, productData, inventoryData, entryData, userData, alertData] = await Promise.all([
        api('/api/categories'),
        api('/api/admin/products'),
        api('/api/inventory'),
        api('/api/inventory/entries'),
        api('/api/users'),
        api('/api/inventory/alerts')
      ]);
      setCategoriesList(categoryData);
      setProducts(productData);
      setInventory(inventoryData);
      setEntries(entryData);
      setUsers(userData);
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

  const saveEntry = async event => {
    event.preventDefault();
    try {
      await api('/api/inventory/entries', {
        method: 'POST',
        body: JSON.stringify({
          supplier_name: entryForm.supplier_name,
          entry_date: entryForm.entry_date,
          items: [{
            product_id: Number(entryForm.product_id),
            quantity: Number(entryForm.quantity),
            unit_cost: Number(entryForm.unit_cost)
          }]
        })
      });
      setEntryForm({ supplier_name: '', entry_date: new Date().toISOString().slice(0, 10), product_id: '', quantity: 1, unit_cost: 0 });
      setMessage('Entrada registrada correctamente.');
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const saveUser = async event => {
    event.preventDefault();
    try {
      await api('/api/users', { method: 'POST', body: JSON.stringify(userForm) });
      setUserForm({ name: '', username: '', password: '', role: 'cashier' });
      setMessage('Usuario creado correctamente.');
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
    <div className="admin-shell">
      <aside>
        <h1>Dulcería García</h1>
        {[
          ['products', 'Productos'],
          ['inventory', 'Inventario'],
          ['entries', 'Entradas'],
          ['users', 'Usuarios'],
          ['alerts', 'Alertas']
        ].map(([id, label]) => (
          <button type="button" className={tab === id ? 'active' : ''} onClick={() => setTab(id)} key={id}>{label}</button>
        ))}
      </aside>
      <main>
        <div className="admin-top">
          <div><strong>{user.name}</strong><br /><small>{user.role === 'admin' ? 'Administrador' : 'Cajero'}</small></div>
          <button type="button" onClick={logout}>Cerrar sesión</button>
        </div>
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
        {tab === 'users' && <UsersTab
          users={users}
          userForm={userForm}
          setUserForm={setUserForm}
          saveUser={saveUser}
          toggleUser={toggleUser}
        />}
        {tab === 'alerts' && <AlertsTab alerts={alerts} />}
      </main>
    </div>
  );
}
