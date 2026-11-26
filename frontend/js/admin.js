const token = localStorage.getItem('dg_token');
const storedUser = JSON.parse(localStorage.getItem('dg_user') || 'null');
if (!token || !storedUser) location.href = 'login.html';

document.getElementById('admin-name').textContent = storedUser?.name || '';
document.getElementById('admin-role').textContent = storedUser?.role === 'admin' ? 'Administrador' : 'Cajero';

async function api(path, options = {}) {
    const response = await fetch(path, {
        ...options,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Error en la operación.');
    return data;
}

document.querySelectorAll('aside button').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('aside button').forEach(item => item.classList.remove('active'));
        document.querySelectorAll('.panel').forEach(panel => panel.classList.remove('active'));
        button.classList.add('active');
        document.getElementById(button.dataset.panel).classList.add('active');
    });
});

document.getElementById('logout').addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('dg_token');
    localStorage.removeItem('dg_user');
    location.href = 'login.html';
});

async function loadCategories() {
    const categories = await api('/api/categories');
    const options = categories.map(category => `<option value="${category.id}">${category.name}</option>`).join('');
    document.getElementById('product-category').innerHTML = options;
}

async function loadProducts() {
    const products = await api('/api/admin/products');
    document.getElementById('product-table').innerHTML = products.map(product => `
        <tr><td>${product.code}</td><td>${product.name}</td><td>${product.category_name}</td>
        <td>$${Number(product.sale_price).toFixed(2)}</td><td>${product.stock}</td>
        <td><span class="badge ${product.active ? '' : 'low'}">${product.active ? 'Activo' : 'Inactivo'}</span></td>
        <td><button onclick="editProduct(${product.id})">Editar</button>
        <button onclick="toggleProduct(${product.id}, ${product.active ? 'false' : 'true'})">${product.active ? 'Desactivar' : 'Activar'}</button></td></tr>
    `).join('');
    const options = products.map(product => `<option value="${product.id}">${product.code} - ${product.name}</option>`).join('');
    document.getElementById('adjust-product').innerHTML = options;
    document.getElementById('entry-product').innerHTML = options;
    window.currentProducts = products;
}

window.editProduct = id => {
    const product = window.currentProducts.find(item => item.id === id);
    if (!product) return;
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-code').value = product.code;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-category').value = product.category_id;
    document.getElementById('product-unit').value = product.unit;
    document.getElementById('purchase-price').value = product.purchase_price;
    document.getElementById('sale-price').value = product.sale_price;
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('minimum-stock').value = product.minimum_stock;
    document.getElementById('product-image').value = product.image || '';
};

window.toggleProduct = async (id, active) => {
    try {
        await api(`/api/products/${id}/status`, { method: 'PATCH', body: JSON.stringify({ active }) });
        await loadProducts();
    } catch (error) {
        document.getElementById('product-message').textContent = error.message;
    }
};

document.getElementById('clear-product').addEventListener('click', () => {
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';
});

document.getElementById('product-form').addEventListener('submit', async event => {
    event.preventDefault();
    const id = document.getElementById('product-id').value;
    const body = {
        code: document.getElementById('product-code').value,
        name: document.getElementById('product-name').value,
        category_id: Number(document.getElementById('product-category').value),
        unit: document.getElementById('product-unit').value,
        purchase_price: Number(document.getElementById('purchase-price').value),
        sale_price: Number(document.getElementById('sale-price').value),
        stock: Number(document.getElementById('product-stock').value),
        minimum_stock: Number(document.getElementById('minimum-stock').value),
        image: document.getElementById('product-image').value
    };
    try {
        await api(id ? `/api/products/${id}` : '/api/products', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
        document.getElementById('product-message').textContent = 'Producto guardado correctamente.';
        document.getElementById('product-form').reset();
        document.getElementById('product-id').value = '';
        await Promise.all([loadProducts(), loadInventory(), loadAlerts()]);
    } catch (error) {
        document.getElementById('product-message').textContent = error.message;
    }
});

async function loadInventory() {
    const inventory = await api('/api/inventory');
    document.getElementById('inventory-table').innerHTML = inventory.map(product => `
        <tr><td>${product.code}</td><td>${product.name}</td><td>${product.category_name}</td>
        <td>${product.stock}</td><td>${product.minimum_stock}</td>
        <td><span class="badge ${product.stock <= product.minimum_stock ? 'low' : ''}">${product.stock === 0 ? 'Sin stock' : product.stock <= product.minimum_stock ? 'Crítico' : 'Normal'}</span></td></tr>
    `).join('');
}

document.getElementById('adjustment-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
        await api('/api/inventory/adjustments', { method: 'POST', body: JSON.stringify({
            product_id: Number(document.getElementById('adjust-product').value),
            quantity: Number(document.getElementById('adjust-stock').value),
            reason: document.getElementById('adjust-reason').value
        }) });
        document.getElementById('inventory-message').textContent = 'Ajuste registrado correctamente.';
        document.getElementById('adjustment-form').reset();
        await Promise.all([loadProducts(), loadInventory(), loadAlerts()]);
    } catch (error) {
        document.getElementById('inventory-message').textContent = error.message;
    }
});

async function loadEntries() {
    const entries = await api('/api/inventory/entries');
    document.getElementById('entry-table').innerHTML = entries.flatMap(entry =>
        entry.items.map(item => `<tr><td>${entry.entry_date}</td><td>${entry.supplier_name || '-'}</td><td>${item.product_name}</td><td>${item.quantity}</td><td>$${Number(item.unit_cost).toFixed(2)}</td></tr>`)
    ).join('');
}

document.getElementById('entry-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
        await api('/api/inventory/entries', { method: 'POST', body: JSON.stringify({
            supplier_name: document.getElementById('supplier-name').value,
            entry_date: document.getElementById('entry-date').value,
            items: [{
                product_id: Number(document.getElementById('entry-product').value),
                quantity: Number(document.getElementById('entry-quantity').value),
                unit_cost: Number(document.getElementById('entry-cost').value)
            }]
        }) });
        document.getElementById('entry-message').textContent = 'Entrada registrada correctamente.';
        document.getElementById('entry-form').reset();
        await Promise.all([loadProducts(), loadInventory(), loadEntries(), loadAlerts()]);
    } catch (error) {
        document.getElementById('entry-message').textContent = error.message;
    }
});

async function loadUsers() {
    const users = await api('/api/users');
    document.getElementById('user-table').innerHTML = users.map(user => `
        <tr><td>${user.name}</td><td>${user.username}</td><td>${user.role === 'admin' ? 'Administrador' : 'Cajero'}</td>
        <td>${user.active ? 'Activo' : 'Inactivo'}</td>
        <td><button onclick="toggleUser(${user.id}, ${user.active ? 'false' : 'true'})">${user.active ? 'Desactivar' : 'Activar'}</button></td></tr>
    `).join('');
}

window.toggleUser = async (id, active) => {
    try {
        await api(`/api/users/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
        await loadUsers();
    } catch (error) {
        document.getElementById('user-message').textContent = error.message;
    }
};

document.getElementById('user-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
        await api('/api/users', { method: 'POST', body: JSON.stringify({
            name: document.getElementById('user-name').value,
            username: document.getElementById('user-username').value,
            password: document.getElementById('user-password').value,
            role: document.getElementById('user-role').value
        }) });
        document.getElementById('user-message').textContent = 'Usuario creado correctamente.';
        document.getElementById('user-form').reset();
        await loadUsers();
    } catch (error) {
        document.getElementById('user-message').textContent = error.message;
    }
});

async function loadAlerts() {
    const alerts = await api('/api/inventory/alerts');
    document.getElementById('alerts-list').innerHTML = alerts.length
        ? alerts.map(product => `<div class="alert"><strong>${product.name}</strong> — existencia ${product.stock}, mínimo ${product.minimum_stock}</div>`).join('')
        : '<p>No hay productos críticos.</p>';
}

async function initialize() {
    try {
        await api('/api/auth/me');
        await loadCategories();
        await Promise.all([loadProducts(), loadInventory(), loadEntries(), loadUsers(), loadAlerts()]);
        document.getElementById('entry-date').value = new Date().toISOString().slice(0, 10);
    } catch (error) {
        localStorage.removeItem('dg_token');
        localStorage.removeItem('dg_user');
        location.href = 'login.html';
    }
}

initialize();
