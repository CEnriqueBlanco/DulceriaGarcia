import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Formulario login
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  // Formulario registro
  const [regForm, setRegForm] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
    role: 'cashier'
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Detector de teclado invisible:
  // Si tecleas "admin" en login -> activa registro
  // Si tecleas "admin" en registro -> regresa a login
  useEffect(() => {
    let buffer = '';
    const secretCode = 'admin';

    const handleKeyDown = event => {
      // Solo capturar letras o números
      if (event.key && event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
        buffer = (buffer + event.key.toLowerCase()).slice(-secretCode.length);
        if (buffer === secretCode) {
          setIsRegisterMode(prev => !prev);
          setError('');
          setSuccess('');
          buffer = '';
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogin = async event => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginForm.username.trim(),
          password: loginForm.password
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Credenciales inválidas.');

      localStorage.setItem('dg_token', data.token);
      localStorage.setItem('dg_user', JSON.stringify(data.user));
      navigate(data.user.role === 'admin' ? '/admin' : '/caja');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async event => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (regForm.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regForm.name.trim(),
          username: regForm.username.trim(),
          password: regForm.password,
          role: regForm.role,
          secretKey: 'admin'
        })
      });
      const data = await response.json().catch(() => ({ error: 'Error de comunicación con el servidor. Verifica que el backend esté iniciado.' }));
      if (!response.ok) throw new Error(data.error || 'No se pudo crear la cuenta.');

      localStorage.setItem('dg_token', data.token);
      localStorage.setItem('dg_user', JSON.stringify(data.user));
      navigate(data.user.role === 'admin' ? '/admin' : '/caja');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-page">
      <div className="login-card">
        <NavLink to="/">← Volver a la tienda</NavLink>

        {isRegisterMode ? (
          /* FORMULARIO DE REGISTRO SECRETO */
          <form onSubmit={handleRegister}>
            <h1>Registrar personal</h1>
            <p>Alta de usuario autorizado para el sistema.</p>

            <label htmlFor="regName">Nombre completo</label>
            <input
              id="regName"
              placeholder="Nombre y apellidos"
              value={regForm.name}
              onChange={e => setRegForm({ ...regForm, name: e.target.value })}
              required
            />

            <label htmlFor="regUsername">Usuario (login)</label>
            <input
              id="regUsername"
              placeholder="usuario.login"
              value={regForm.username}
              onChange={e => setRegForm({ ...regForm, username: e.target.value })}
              required
            />

            <label htmlFor="regRole">Tipo de cuenta</label>
            <select
              id="regRole"
              value={regForm.role}
              onChange={e => setRegForm({ ...regForm, role: e.target.value })}
            >
              <option value="cashier">Cajero</option>
              <option value="admin">Administrador</option>
            </select>

            <label htmlFor="regPassword">Contraseña</label>
            <input
              id="regPassword"
              type="password"
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              value={regForm.password}
              onChange={e => setRegForm({ ...regForm, password: e.target.value })}
              required
            />

            <label htmlFor="regConfirm">Confirmar contraseña</label>
            <input
              id="regConfirm"
              type="password"
              minLength={6}
              placeholder="Repite la contraseña"
              value={regForm.confirmPassword}
              onChange={e => setRegForm({ ...regForm, confirmPassword: e.target.value })}
              required
            />

            {error && <div className="form-error">{error}</div>}
            {success && <div className="form-success">{success}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'Creando cuenta…' : 'Crear y entrar al sistema'}
            </button>

            <button
              type="button"
              className="btn-cancel"
              onClick={() => { setIsRegisterMode(false); setError(''); setSuccess(''); }}
            >
              Volver a Iniciar Sesión
            </button>
          </form>
        ) : (
          /* FORMULARIO DE LOGIN NORMAL (100% LIMPIO) */
          <form onSubmit={handleLogin}>
            <h1>Acceso al sistema</h1>
            <p>Inicio de sesión exclusivo para personal (Administrador y Cajero).</p>

            <label htmlFor="loginUser">Usuario</label>
            <input
              id="loginUser"
              placeholder="Ej. admin"
              value={loginForm.username}
              onChange={e => setLoginForm({ ...loginForm, username: e.target.value })}
              required
            />

            <label htmlFor="loginPass">Contraseña</label>
            <input
              id="loginPass"
              type="password"
              placeholder="Tu contraseña"
              value={loginForm.password}
              onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
              required
            />

            {error && <div className="form-error">{error}</div>}

            <button type="submit" disabled={loading}>
              {loading ? 'Iniciando…' : 'Iniciar sesión'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
