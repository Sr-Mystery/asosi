import React, { useState } from 'react';
import { Factory, KeyRound, ShieldCheck, User, ArrowRight, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginView() {
  const { login, resetDemoData } = useApp();
  const [email, setEmail] = useState('rafael@asosi.com');
  const [password, setPassword] = useState('1234');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (!res.ok) {
      setError(res.message);
    }
  };

  const fillAccount = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
            <div className="brand-icon" style={{ width: 44, height: 44 }}>
              <Factory size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.2 }}>
                ASOSI
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Prototipo Beta · Gestión Productiva
              </div>
            </div>
          </div>

          <h1 style={{ margin: '0 0 6px', fontSize: '1.45rem', fontWeight: 700 }}>
            Iniciar sesión
          </h1>
          <p style={{ margin: '0 0 22px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Ingresa tus credenciales para acceder según tu rol y línea productiva.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@asosi.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div
                style={{
                  background: 'var(--danger-bg)',
                  border: '1px solid var(--danger-border)',
                  color: 'var(--danger-text)',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                }}
              >
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ marginTop: 4, padding: '11px 16px' }}>
              <KeyRound size={17} />
              Entrar al sistema
            </button>
          </form>
        </div>

        <div className="login-right">
          <div>
            <span className="badge badge-info" style={{ marginBottom: 12 }}>
              Modo presentación · Versión Beta
            </span>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.05rem', fontWeight: 700 }}>
              Accesos rápidos de demostración
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Selecciona un perfil para rellenar sus credenciales y comprobar cómo cambian los permisos.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <button
                type="button"
                className="demo-account-btn"
                onClick={() => fillAccount('rafael@asosi.com', '1234')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={18} color="var(--primary)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>Administrador</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      rafael@asosi.com · Acceso completo (3 líneas)
                    </div>
                  </div>
                </div>
                <ArrowRight size={15} color="var(--text-muted)" />
              </button>

            </div>
          </div>

          <div
            style={{
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Los cambios se guardan localmente en este navegador.
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={resetDemoData}
              title="Restaurar datos iniciales de demostración"
            >
              <RotateCcw size={13} />
              Restaurar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

