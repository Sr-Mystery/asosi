import React, { useState } from 'react';
import { KeyRound, ShieldCheck, User, CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AccountView() {
  const { data, currentUser, isAdmin, changeOwnPassword, resetDemoData } = useApp();

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const lineName =
    data.lineas.find((l) => l.id === currentUser.lineaAsignada)?.nombre || 'Todas las líneas';

  const handleChangePassword = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPass !== confirmPass) {
      setError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    const res = changeOwnPassword(currentPass, newPass);
    if (!res.ok) {
      setError(res.message);
    } else {
      setSuccess('Contraseña actualizada. Usa tu nueva contraseña en el próximo inicio de sesión.');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    }
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Información de tu cuenta</h2>
            <p className="card-desc">Resumen de tu perfil y permisos activos</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>Nombre</span>
            <strong>{currentUser.nombre}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>Correo</span>
            <span>{currentUser.email}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>Rol</span>
            {isAdmin ? (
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
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>Permiso de edición</span>
            <strong>{isAdmin ? 'Línea 1, Línea 2 y Línea 3' : lineName}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0' }}>
            <span style={{ color: 'var(--text-muted)' }}>Exportación Excel</span>
            <span className="badge badge-success">
              <CheckCircle2 size={12} />
              Habilitada
            </span>
          </div>
        </div>

        <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            ¿Terminaste una prueba o quieres preparar una nueva demostración para tu director?
          </p>
          <button type="button" className="btn btn-sm" onClick={resetDemoData}>
            <RotateCcw size={14} />
            Restaurar datos de demostración
          </button>
        </div>
      </div>

      {/* HU-26: Cambiar contraseña propia */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Cambiar contraseña propia</h2>
            <p className="card-desc">
              Valida tu contraseña actual para actualizar tu clave de acceso de forma segura.
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Contraseña actual</label>
            <input
              type="password"
              className="form-control"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nueva contraseña</label>
            <input
              type="password"
              className="form-control"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Confirmar nueva contraseña</label>
            <input
              type="password"
              className="form-control"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              minLength={6}
              required
            />
          </div>

          {error && (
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
          )}

          {success && <div className="success-banner">{success}</div>}

          <div>
            <button type="submit" className="btn btn-primary">
              <KeyRound size={16} />
              Actualizar contraseña
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

