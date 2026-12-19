import React, { useState } from 'react';
import { UserPlus, ShieldCheck, User, Trash2, X, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function UsersView() {
  const { data, currentUser, createUser, deleteUser, assignLineToUser, notify } = useApp();

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'user',
    lineaAsignada: 'L1',
  });
  const [error, setError] = useState('');

  // Modal de confirmación (HU-04 y HU-05)
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleCreate = (e) => {
    e.preventDefault();
    setError('');
    const res = createUser(form);
    if (res.ok) {
      setShowCreate(false);
      setForm({ nombre: '', email: '', password: '', rol: 'user', lineaAsignada: 'L1' });
    } else {
      setError(res.message);
    }
  };

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    const res = deleteUser(confirmDelete.id);
    if (!res.ok) notify(res.message, 'error');
    setConfirmDelete(null);
  };

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Gestión de usuarios y permisos</h2>
            <p className="card-desc">
              Crea usuarios normales o nuevos administradores, asigna la línea productiva editable de cada
              operador y revoca accesos cuando sea necesario.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <UserPlus size={16} />
            Crear cuenta
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre y correo</th>
                <th>Tipo de cuenta</th>
                <th>Línea productiva asignada (HU-09)</th>
                <th>Alta</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <span className="code-chip">{u.id}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {u.nombre}{' '}
                        {isSelf && <span className="badge badge-info">Tú</span>}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </td>
                    <td>
                      {u.rol === 'admin' ? (
                        <span className="badge badge-info">
                          <ShieldCheck size={12} />
                          Administrador
                        </span>
                      ) : (
                        <span className="badge badge-neutral">
                          <User size={12} />
                          Usuario normal
                        </span>
                      )}
                    </td>
                    <td>
                      {u.rol === 'admin' ? (
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Todas las líneas (L1, L2, L3)
                        </span>
                      ) : (
                        <select
                          className="form-control"
                          style={{ maxWidth: 230, padding: '6px 10px' }}
                          value={u.lineaAsignada || 'L1'}
                          onChange={(e) => assignLineToUser(u.id, e.target.value)}
                        >
                          {data.lineas.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.nombre} ({l.area})
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                      {u.fechaCreacion}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-soft"
                        disabled={isSelf}
                        title={
                          isSelf
                            ? 'No puedes eliminar tu propia cuenta activa'
                            : 'Eliminar cuenta del sistema'
                        }
                        onClick={() => setConfirmDelete(u)}
                      >
                        <Trash2 size={14} />
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal HU-02 y HU-03: Crear usuario normal o administrador */}
      {showCreate && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">Crear nueva cuenta de acceso</h3>
              <button className="btn btn-sm" onClick={() => setShowCreate(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="form-grid">
              <div className="form-group full">
                <label className="form-label">Tipo de cuenta</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, rol: 'user' })}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      border: `2px solid ${form.rol === 'user' ? 'var(--primary)' : 'var(--border)'}`,
                      background: form.rol === 'user' ? 'var(--primary-soft)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Usuario normal (HU-02)</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Edita solo su línea asignada
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, rol: 'admin' })}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      border: `2px solid ${form.rol === 'admin' ? 'var(--primary)' : 'var(--border)'}`,
                      background: form.rol === 'admin' ? 'var(--primary-soft)' : 'var(--bg-surface)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Administrador (HU-03)</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Gestión completa del sistema
                    </div>
                  </button>
                </div>
              </div>

              <div className="form-group full">
                <label className="form-label">Nombre completo</label>
                <input
                  className="form-control"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej. Juliana Castro"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="juliana@asosi.com"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contraseña inicial</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Mín. 6 caracteres"
                  minLength={6}
                  required
                />
              </div>

              {form.rol === 'user' && (
                <div className="form-group full">
                  <label className="form-label">Línea productiva asignada para edición</label>
                  <select
                    className="form-control"
                    value={form.lineaAsignada}
                    onChange={(e) => setForm({ ...form, lineaAsignada: e.target.value })}
                  >
                    {data.lineas.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nombre} — {l.area}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {error && (
                <div className="form-group full">
                  <div
                    style={{
                      background: 'var(--danger-bg)',
                      border: '1px solid var(--danger-border)',
                      color: 'var(--danger-text)',
                      padding: '9px 12px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem',
                    }}
                  >
                    {error}
                  </div>
                </div>
              )}

              <div className="form-group full modal-footer" style={{ marginTop: 6 }}>
                <button type="button" className="btn" onClick={() => setShowCreate(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Crear cuenta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación HU-04 / HU-05 */}
      {confirmDelete && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertTriangle size={20} color="var(--danger-text)" />
                <h3 className="modal-title">Confirmar eliminación</h3>
              </div>
              <button className="btn btn-sm" onClick={() => setConfirmDelete(null)}>
                <X size={16} />
              </button>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              ¿Seguro que deseas eliminar la cuenta de{' '}
              <strong>{confirmDelete.nombre}</strong> (
              {confirmDelete.rol === 'admin' ? 'Administrador' : 'Usuario normal'})?
            </p>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Al confirmar, esta persona perderá el acceso inmediatamente al sistema.
            </p>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setConfirmDelete(null)}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
                Sí, eliminar cuenta
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

