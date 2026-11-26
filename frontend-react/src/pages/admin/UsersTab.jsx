export default function UsersTab({ users, userForm, setUserForm, saveUser, toggleUser }) {
  return (
    <section>
      <h2>Usuarios</h2>
      <div className="admin-card">
        <form className="admin-grid" onSubmit={saveUser}>
          <label>Nombre<input value={userForm.name} onChange={e => setUserForm({ ...userForm, name: e.target.value })} required /></label>
          <label>Usuario<input value={userForm.username} onChange={e => setUserForm({ ...userForm, username: e.target.value })} required /></label>
          <label>Contraseña<input type="password" minLength="6" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} required /></label>
          <label>Rol<select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
            <option value="cashier">Cajero</option><option value="admin">Administrador</option>
          </select></label>
          <button className="primary" type="submit">Crear usuario</button>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nombre</th><th>Usuario</th><th>Rol</th><th>Estado</th><th /></tr></thead>
            <tbody>{users.map(target => (
              <tr key={target.id}>
                <td>{target.name}</td><td>{target.username}</td>
                <td>{target.role === 'admin' ? 'Administrador' : 'Cajero'}</td>
                <td>{target.active ? 'Activo' : 'Inactivo'}</td>
                <td><button type="button" onClick={() => toggleUser(target)}>{target.active ? 'Desactivar' : 'Activar'}</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
