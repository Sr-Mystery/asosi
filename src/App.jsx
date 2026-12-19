import React, { useState } from 'react';
import {
  LayoutDashboard,
  Factory,
  ClipboardList,
  Boxes,
  Building2,
  Users,
  KeyRound,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import LinesView from './components/LinesView';
import ProductionView from './components/ProductionView';
import CatalogView from './components/CatalogView';
import DirectoryView from './components/DirectoryView';
import UsersView from './components/UsersView';
import AccountView from './components/AccountView';

const PAGE_META = {
  inicio: {
    title: 'Panel general',
    subtitle: 'Resumen claro de producción, inventario y líneas operativas',
  },
  lineas: {
    title: 'Líneas productivas',
    subtitle: 'Consulta las 3 líneas y edita únicamente aquellas donde tengas permiso',
  },
  produccion: {
    title: 'Producción y salidas',
    subtitle: 'Registra fabricación, consumo de materia prima en kg y despachos de producto',
  },
  catalogo: {
    title: 'Productos y materias primas',
    subtitle: 'Búsqueda rápida por ID, nombre o fecha, rendimientos y descarga en Excel',
  },
  directorio: {
    title: 'Empresas y proveedores',
    subtitle: 'Consulta por ID, nombre o fecha y exportación en Excel (.xlsx)',
  },
  usuarios: {
    title: 'Usuarios y permisos',
    subtitle: 'Administración de cuentas y asignación de líneas productivas',
  },
  cuenta: {
    title: 'Mi cuenta',
    subtitle: 'Perfil activo y cambio de contraseña propia',
  },
};

function ToastStack() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: 2,
            }}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

function AuthenticatedShell() {
  const { currentUser, isAdmin, logout, data } = useApp();
  const [page, setPage] = useState('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (nextPage) => {
    setPage(nextPage);
    setMobileMenuOpen(false);
  };

  const navItems = [
    { id: 'inicio', label: 'Inicio', icon: LayoutDashboard, section: 'Operación' },
    { id: 'lineas', label: 'Líneas productivas', icon: Factory, section: 'Operación' },
    { id: 'produccion', label: 'Producción y salidas', icon: ClipboardList, section: 'Operación' },
    { id: 'catalogo', label: 'Productos y materias', icon: Boxes, section: 'Catálogo y consultas' },
    { id: 'directorio', label: 'Empresas y proveedores', icon: Building2, section: 'Catálogo y consultas' },
    ...(isAdmin
      ? [{ id: 'usuarios', label: 'Usuarios y permisos', icon: Users, section: 'Administración' }]
      : []),
    { id: 'cuenta', label: 'Mi cuenta', icon: KeyRound, section: 'Preferencias' },
  ];

  const sections = [...new Set(navItems.map((i) => i.section))];
  const meta = PAGE_META[page] || PAGE_META.inicio;
  const userLineName =
    data.lineas.find((l) => l.id === currentUser.lineaAsignada)?.nombre || 'Sin línea';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="brand-box">
          <div className="brand-icon">
            <Factory size={20} />
          </div>
          <div>
            <div className="brand-title">ASOSI</div>
            <div className="brand-sub">Versión Beta · Prototipo</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Menú principal">
          {sections.map((section) => (
            <React.Fragment key={section}>
              <div className="nav-section-label">{section}</div>
              {navItems
                .filter((item) => item.section === section)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${page === item.id ? 'active' : ''}`}
                      onClick={() => navigate(item.id)}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-pill-name">{currentUser.nombre}</div>
            <div className="user-pill-role">
              {isAdmin ? 'Administrador · Acceso total' : `Usuario · ${userLineName}`}
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={logout} style={{ width: '100%' }}>
            <LogOut size={15} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-sm mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div>
              <h1 className="page-title">{meta.title}</h1>
              <p className="page-subtitle">{meta.subtitle}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`badge ${isAdmin ? 'badge-info' : 'badge-success'}`}>
              {isAdmin ? 'Rol: Administrador' : `Editable: ${currentUser.lineaAsignada}`}
            </span>
          </div>
        </header>

        <main className="content-container">
          {page === 'inicio' && <DashboardView onNavigate={navigate} />}
          {page === 'lineas' && <LinesView />}
          {page === 'produccion' && <ProductionView />}
          {page === 'catalogo' && <CatalogView />}
          {page === 'directorio' && <DirectoryView />}
          {page === 'usuarios' && isAdmin && <UsersView />}
          {page === 'cuenta' && <AccountView />}
        </main>
      </div>
    </div>
  );
}

function RootRouter() {
  const { currentUser } = useApp();
  return (
    <>
      {currentUser ? <AuthenticatedShell /> : <LoginView />}
      <ToastStack />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <RootRouter />
    </AppProvider>
  );
}

