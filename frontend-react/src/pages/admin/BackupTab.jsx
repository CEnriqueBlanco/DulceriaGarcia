import { useEffect, useState } from 'react';

export default function BackupTab({ api }) {
  const [backups, setBackups] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const loadBackups = async () => {
    try {
      setBackups(await api('/api/admin/backups'));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const createBackup = async () => {
    setCreating(true);
    setMessage('');
    setError('');
    try {
      const result = await api('/api/admin/backup', { method: 'POST' });
      setMessage(result.message);
      await loadBackups();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Respaldos de la Base de Datos</h2>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '0.95rem' }}>
            Genera una copia de seguridad de todo el sistema con una sola acción.
          </p>
        </div>
      </div>

      <div className="admin-card">
        <div className="backup-hero">
          <div>
            <h3 style={{ margin: '0 0 6px 0' }}>💾 Crear respaldo ahora</h3>
            <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
              Se guardará una copia completa de productos, inventario, ventas y usuarios en la carpeta <code>backend/data/backups</code>.
            </p>
          </div>
          <button className="button primary" type="button" onClick={createBackup} disabled={creating}>
            {creating ? 'Generando…' : '🛟 Generar respaldo'}
          </button>
        </div>

        {message && <p className="form-success" role="status">{message}</p>}
        {error && <p className="admin-message" role="alert">{error}</p>}

        <hr style={{ margin: '2rem 0 1.5rem', borderColor: 'rgba(248,28,156,.14)' }} />

        <h3>Respaldos disponibles</h3>
        <div className="table-wrap admin-styled-table">
          <table>
            <thead>
              <tr>
                <th>Archivo</th>
                <th>Tamaño</th>
                <th>Fecha de creación</th>
              </tr>
            </thead>
            <tbody>
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
                    Aún no se han generado respaldos.
                  </td>
                </tr>
              ) : (
                backups.map(backup => (
                  <tr key={backup.file}>
                    <td><code>{backup.file}</code></td>
                    <td>{backup.size_kb} KB</td>
                    <td>{backup.created_at ? backup.created_at.replace('T', ' ').slice(0, 19) : '-'}</td>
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
