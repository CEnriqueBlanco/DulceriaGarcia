import { useState, useMemo } from 'react';

function EditUserView({ userForm, setUserForm, saveUser, onBack }) {
  return (
    <div className="admin-edit-view">
      <div className="admin-edit-header">
        <button type="button" className="admin-back-btn" onClick={onBack}>
          ← Regresar a usuarios
        </button>
        <div style={{ marginTop: '12px' }}>
          <h2 style={{ margin: 0 }}>Editar Usuario: <span style={{ color: 'var(--rosa)' }}>{userForm.name || 'Sin nombre'}</span></h2>
          <p style={{ color: '#666', margin: '4px 0 0 0' }}>
            Modifica el nombre, el rol asignado y la contraseña de este usuario del sistema.
          </p>
        </div>
      </div>

      <div className="admin-card" style={{ marginTop: '20px' }}>
        <form className="admin-form-grid" onSubmit={saveUser}>
          <div className="form-group">
            <label>Nombre completo</label>
            <input
              value={userForm.name}
              onChange={e => setUserForm({ ...userForm, name: e.target.value })}
              placeholder="Nombre y apellidos"
              required
            />
          </div>

          <div className="form-group">
            <label>Nombre de usuario (login)</label>
            <input
              value={userForm.username}
              onChange={e => setUserForm({ ...userForm, username: e.target.value })}
              disabled={Boolean(userForm.id)}
              required
            />
          </div>

          <div className="form-group">
            <label>Nueva contraseña (opcional)</label>
            <input
              type="password"
              minLength="6"
              value={userForm.password}
              onChange={e => setUserForm({ ...userForm, password: e.target.value })}
              placeholder="Dejar en blanco para conservar la actual"
            />
          </div>

          <div className="form-group">
            <label>Rol asignado</label>
            <select
              value={userForm.role}
              onChange={e => setUserForm({ ...userForm, role: e.target.value })}
            >
              <option value="cashier">Cajero</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <div className="form-actions-full">
            <button className="button primary" type="submit">
              Actualizar Usuario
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

export default function UsersTab({
  users,
  userForm,
  setUserForm,
  saveUser,
  clearUserForm,
  editUser,
  toggleUser
}) {
  const [searchTerm, setSearchTerm] = useState('');

  const isEditing = Boolean(userForm.id);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = !searchTerm ||
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [users, searchTerm]);

  // SI ESTAMOS EN MODO EDICIÓN, SE MUESTRA EL COMPONENTE SEPARADO
  if (isEditing) {
    return (
      <EditUserView
        userForm={userForm}
        setUserForm={setUserForm}
        saveUser={saveUser}
        onBack={clearUserForm}
      />
    );
  }

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Administración de Usuarios y Roles</h2>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '0.95rem' }}>
            Registra usuarios de caja o administradores y gestiona sus accesos.
          </p>
        </div>
        <div className="filter-stats-badge">
          {filteredUsers.length} de {users.length} usuarios
        </div>
      </div>

      <div className="admin-card">
        {/* FORMULARIO DE ALTA ESTILIZADO */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>✨ Registrar Nuevo Usuario</h3>
          <span style={{ fontSize: '0.85rem', color: '#888' }}>
            El usuario usará estos datos para iniciar sesión
          </span>
        </div>

        <form className="admin-form-grid" onSubmit={saveUser}>
          <div className="form-group">
            <label>Nombre completo</label>
            <input
              value={userForm.name}
              onChange={e => setUserForm({ ...userForm, name: e.target.value })}
              placeholder="Nombre y apellidos"
              required
            />
          </div>

          <div className="form-group">
            <label>Nombre de usuario (login)</label>
            <input
              value={userForm.username}
              onChange={e => setUserForm({ ...userForm, username: e.target.value })}
              placeholder="usuario.login"
              disabled={Boolean(userForm.id)}
              required
            />
          </div>

          <div className="form-group">
            <label>Contraseña inicial</label>
            <input
              type="password"
              minLength="6"
              value={userForm.password}
              onChange={e => setUserForm({ ...userForm, password: e.target.value })}
              placeholder="Mínimo 6 caracteres"
              required={!userForm.id}
            />
          </div>

          <div className="form-group">
            <label>Rol asignado</label>
            <select
              value={userForm.role}
              onChange={e => setUserForm({ ...userForm, role: e.target.value })}
            >
              <option value="cashier">Cajero</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <div className="form-actions-full">
            <button className="button primary" type="submit">
              Crear Usuario
            </button>
          </div>
        </form>

        <hr style={{ margin: '2rem 0 1.5rem', borderColor: 'rgba(248,28,156,.14)' }} />

        {/* BARRA DE BÚSQUEDA */}
        <div className="admin-filter-bar">
          <div className="filter-input-wrap">
            <span className="filter-icon">🔍</span>
            <input
              type="search"
              placeholder="Buscar por nombre o usuario..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* TABLA DE USUARIOS */}
        <div className="table-wrap admin-styled-table">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Fecha de registro</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem', color: '#888' }}>
                    No se encontraron usuarios que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filteredUsers.map(target => (
                  <tr key={target.id}>
                    <td><strong>{target.name}</strong></td>
                    <td><code>{target.username}</code></td>
                    <td>
                      <span className="category-pill">
                        {target.role === 'admin' ? 'Administrador' : 'Cajero'}
                      </span>
                    </td>
                    <td>
                      <span className={target.active ? 'badge' : 'badge low'}>
                        {target.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>{target.created_at ? target.created_at.slice(0, 10) : '-'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button type="button" className="action-btn-edit" onClick={() => editUser(target)}>
                          Editar
                        </button>
                        <button
                          type="button"
                          className={target.active ? 'action-btn-toggle' : 'action-btn-activate'}
                          onClick={() => toggleUser(target)}
                        >
                          {target.active ? 'Desactivar' : 'Activar'}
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
