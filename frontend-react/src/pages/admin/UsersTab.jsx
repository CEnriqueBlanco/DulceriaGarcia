export default function UsersTab({
  users,
  userForm,
  setUserForm,
  saveUser,
  clearUserForm,
  editUser,
  toggleUser
}) {
  return (
    <section>
      <h2>Administración de usuarios y roles</h2>
      <div className="admin-card">
        <h3>{userForm.id ? 'Editar usuario' : 'Registrar nuevo usuario'}</h3>
        <form className="admin-grid" onSubmit={saveUser}>
          <label>Nombre completo
            <input
              value={userForm.name}
              onChange={e => setUserForm({ ...userForm, name: e.target.value })}
              placeholder="Ej. Paola Becerra"
              required
            />
          </label>
          <label>Nombre de usuario (login)
            <input
              value={userForm.username}
              onChange={e => setUserForm({ ...userForm, username: e.target.value })}
              placeholder="Ej. paola"
              disabled={Boolean(userForm.id)}
              required
            />
          </label>
          <label>
            {userForm.id ? 'Nueva contraseña (opcional)' : 'Contraseña inicial'}
            <input
              type="password"
              minLength="6"
              value={userForm.password}
              onChange={e => setUserForm({ ...userForm, password: e.target.value })}
              placeholder={userForm.id ? 'Dejar en blanco para conservar' : 'Mínimo 6 caracteres'}
              required={!userForm.id}
            />
          </label>
          <label>Rol asignado
            <select
              value={userForm.role}
              onChange={e => setUserForm({ ...userForm, role: e.target.value })}
            >
              <option value="cashier">Cajero</option>
              <option value="admin">Administrador</option>
            </select>
          </label>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
            <button className="button primary" type="submit">
              {userForm.id ? 'Actualizar usuario' : 'Crear usuario'}
            </button>
            {userForm.id && (
              <button type="button" onClick={clearUserForm}>Cancelar</button>
            )}
          </div>
        </form>

        <hr style={{ margin: '1.5rem 0', borderColor: 'var(--color-border, #eee)' }} />

        <h3>Listado de usuarios del sistema</h3>
        <div className="table-wrap">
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
              {users.map(target => (
                <tr key={target.id}>
                  <td><strong>{target.name}</strong></td>
                  <td><code>{target.username}</code></td>
                  <td>
                    <span className="badge">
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
                    <button type="button" onClick={() => editUser(target)}>Editar</button>{' '}
                    <button type="button" onClick={() => toggleUser(target)}>
                      {target.active ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
