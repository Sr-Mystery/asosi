import React from 'react';
import {
  Boxes,
  Scale,
  Factory,
  Truck,
  ArrowRight,
  CheckCircle2,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DashboardView({ onNavigate }) {
  const { data, currentUser, isAdmin, canEditLine } = useApp();

  const totalStockProductos = data.productos.reduce((acc, p) => acc + p.stockActual, 0);
  const totalKgMateriaPrima = data.materiasPrimas.reduce((acc, m) => acc + m.stockKg, 0);
  const materiasBajas = data.materiasPrimas.filter((m) => m.stockKg <= m.stockMinimoKg);

  const getProductName = (id) => data.productos.find((p) => p.id === id)?.nombre || id;
  const getLineName = (id) => data.lineas.find((l) => l.id === id)?.nombre || id;

  return (
    <>
      <div className="info-banner" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div>
          <strong>Hola, {currentUser.nombre}.</strong>{' '}
          {isAdmin
            ? 'Tienes rol de Administrador: puedes gestionar usuarios, catálogo, rendimientos y editar las 3 líneas productivas.'
            : `Tienes rol de Usuario normal con permiso de edición en ${getLineName(
                currentUser.lineaAsignada
              )} y modo consulta en las demás líneas.`}
        </div>
        <button className="btn btn-soft btn-sm" onClick={() => onNavigate('produccion')}>
          Registrar producción
          <ArrowRight size={14} />
        </button>
      </div>

      {/* KPIs principales */}
      <div className="grid-4">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Productos registrados</span>
            <div className="kpi-icon">
              <Boxes size={18} />
            </div>
          </div>
          <div className="kpi-value">{data.productos.length}</div>
          <div className="kpi-hint">{totalStockProductos.toLocaleString('es-CO')} unidades en inventario</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Materia prima disponible</span>
            <div className="kpi-icon">
              <Scale size={18} />
            </div>
          </div>
          <div className="kpi-value">{totalKgMateriaPrima.toLocaleString('es-CO')} kg</div>
          <div className="kpi-hint">{data.materiasPrimas.length} materiales activos en kilogramos</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Producciones registradas</span>
            <div className="kpi-icon">
              <Factory size={18} />
            </div>
          </div>
          <div className="kpi-value">{data.producciones.length}</div>
          <div className="kpi-hint">Distribuidas en las 3 líneas productivas</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Salidas de producto</span>
            <div className="kpi-icon">
              <Truck size={18} />
            </div>
          </div>
          <div className="kpi-value">{data.salidasProducto.length}</div>
          <div className="kpi-hint">Empresas, organizaciones y particulares</div>
        </div>
      </div>

      {materiasBajas.length > 0 && (
        <div className="warning-banner">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>Alerta de inventario en materia prima:</strong>{' '}
            {materiasBajas.map((m) => `${m.nombre} (${m.stockKg} kg)`).join(', ')} cerca del stock mínimo.
          </div>
        </div>
      )}

      {/* Resumen de las 3 líneas productivas */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Estado de las líneas productivas</h2>
            <p className="card-desc">
              Visualiza rápidamente qué líneas puedes editar y cuáles son de solo consulta.
            </p>
          </div>
          <button className="btn btn-sm" onClick={() => onNavigate('lineas')}>
            Ir a líneas productivas
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid-3">
          {data.lineas.map((linea) => {
            const editable = canEditLine(linea.id);
            const prodCount = data.producciones.filter((p) => p.lineaId === linea.id).length;
            return (
              <div
                key={linea.id}
                style={{
                  border: `1px solid ${editable ? 'var(--primary-border)' : 'var(--border)'}`,
                  background: editable ? '#fafdfe' : 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="code-chip">{linea.codigo}</span>
                  {editable ? (
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} />
                      Edición habilitada
                    </span>
                  ) : (
                    <span className="badge badge-neutral">
                      <Eye size={12} />
                      Solo consulta
                    </span>
                  )}
                </div>

                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{linea.nombre}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{linea.area}</div>
                </div>

                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'grid', gap: 4 }}>
                  <div>
                    <strong>Estado:</strong> {linea.estado}
                  </div>
                  <div>
                    <strong>Responsable:</strong> {linea.responsable}
                  </div>
                  <div>
                    <strong>Meta diaria:</strong> {linea.metaDiaria} und · <strong>Lotes:</strong> {prodCount}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Últimos movimientos */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Producciones recientes</h2>
              <p className="card-desc">Últimos lotes registrados en planta</p>
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate('produccion')}>
              Ver todas
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Producto</th>
                  <th>Línea</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {data.producciones.slice(0, 4).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="code-chip">{p.id}</span>
                    </td>
                    <td>{getProductName(p.productoId)}</td>
                    <td>{p.lineaId}</td>
                    <td>
                      <strong>{p.cantidadProducida}</strong> ({p.cantidadMateriaPrimaKg} kg)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Despachos recientes</h2>
              <p className="card-desc">Salidas de producto vendido</p>
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate('produccion')}>
              Registrar salida
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Destinatario</th>
                  <th>Cant.</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {data.salidasProducto.slice(0, 4).map((s) => (
                  <tr key={s.id}>
                    <td>{getProductName(s.productoId)}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{s.destinatarioNombre}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {s.tipoDestinatario}
                      </div>
                    </td>
                    <td>
                      <strong>{s.cantidad}</strong>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.fechaHora}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

