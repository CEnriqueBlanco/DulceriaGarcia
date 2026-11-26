import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo iniciar sesión.');
      localStorage.setItem('dg_token', data.token);
      localStorage.setItem('dg_user', JSON.stringify(data.user));
      navigate('/admin');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-page">
      <form className="login-card" onSubmit={submit}>
        <NavLink to="/">← Volver a la tienda</NavLink>
        <h1>Acceso administrativo</h1>
        <p>Usuario, catálogo e inventario.</p>
        <label htmlFor="username">Usuario</label>
        <input id="username" value={form.username} onChange={event => setForm({ ...form, username: event.target.value })} required />
        <label htmlFor="password">Contraseña</label>
        <input id="password" type="password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} required />
        {error && <p className="form-error">{error}</p>}
        <button className="button primary" type="submit" disabled={loading}>
          {loading ? 'Iniciando…' : 'Iniciar sesión'}
        </button>
      </form>
    </section>
  );
}
