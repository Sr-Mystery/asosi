import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Lock, Save, Factory } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LinesView() {
  const { data, canEditLine, updateLine, isAdmin } = useApp();
  const [selectedId, setSelectedId] = useState('L1');

  const selectedLine = data.lineas.find((l) => l.id === selectedId) || data.lineas[0];
  const editable = canEditLine(selectedLine.id);

  const [form, setForm] = useState({
    area: selectedLine.area,
    estado: selectedLine.estado,
    responsable: selectedLine.responsable,
    metaDiaria: selectedLine.metaDiaria,
    turnoActual: selectedLine.turnoActual,
    observaciones: selectedLine.observaciones,
  });

  useEffect(() => {
    setForm({
      area: selectedLine.area,
      estado: selectedLine.estado,
      responsable: selectedLine.responsable,
      metaDiaria: selectedLine.metaDiaria,
      turnoActual: selectedLine.turnoActual,
      observaciones: selectedLine.observaciones,
    });
  }, [selectedLine]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!editable) return;
    updateLine(selectedLine.id, form);
  };

  const lineProducts = data.productos.filter((p) => p.lineaId === selectedLine.id);
  const lineProductions = data.producciones.filter((p) => p.lineaId === selectedLine.id);
  const getProductName = (id) => data.productos.find((p) => p.id === id)?.nombre || id;

  return (
    <>
      {/* Selector visual de las 3 líneas (HU-10, HU-11, HU-12, HU-13, HU-14) */}
      <div className="grid-3">
        {data.lineas.map((linea) => {
          const isSelected = linea.id === selectedLine.id;
          const canEdit = canEditLine(linea.id);
          return (
            <button
              key={linea.id}
              type="button"
              onClick={() => setSelectedId(linea.id)}
              style={{
                textAlign: 'left',
                padding: 18,
                borderRadius: 'var(--radius-md)',
                border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                background: isSelected ? 'var(--bg-surface)' : 'var(--bg-subtle)',
                boxShadow: isSelected ? 'var(--shadow-md)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="code-chip">{linea.codigo}</span>
                {canEdit ? (
                  <span className="badge badge-success">
                    <CheckCircle2 size={12} />
                    {isAdmin ? 'Editable (Admin)' : 'Tu línea asignada'}
                  </span>
                ) : (
                  <span className="badge badge-neutral">
                    <Eye size={12} />
                    Solo lectura
                  </span>
                )}
              </div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 2 }}>{linea.nombre}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{linea.area}</div>
              <div style={{ marginTop: 10, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Estado: <strong>{linea.estado}</strong> · Meta: <strong>{linea.metaDiaria}</strong> und/día
              </div>
            </button>
          );
        })}
      </div>

      {/* Detalle y edición controlada */}
      <div className="card">
        <div className="card-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Factory size={20} color="var(--primary)" />
              <h2 className="card-title">{selectedLine.nombre}</h2>
              {editable ? (
                <span className="badge badge-success">Edición permitida</span>
              ) : (
                <span className="badge badge-neutral">
                  <Lock size={12} />
                  Modo consulta únicamente
                </span>
              )}
            </div>
            <p className="card-desc">
              Última actualización: {selectedLine.ultimaActualizacion}
            </p>
          </div>
        </div>

        {!editable && (
          <div className="info-banner" style={{ marginBottom: 16 }}>
            <Lock size={17} />
            <span>
              Puedes consultar toda la información de <strong>{selectedLine.nombre}</strong>, pero no tienes
              permiso para modificar sus datos. Solo tu línea asignada o un administrador puede editarla.
            </span>
          </div>
        )}

        <form onSubmit={handleSave} className="form-grid">
          <div className="form-group">
            <label className="form-label">Área o especialidad</label>
            <input
              className="form-control"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              disabled={!editable}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Estado operativo</label>
            <select
              className="form-control"
              value={form.estado}
              onChange={(e) => setForm({ ...form, estado: e.target.value })}
              disabled={!editable}
            >
              <option value="Operativa">Operativa</option>
              <option value="En calibración">En calibración</option>
              <option value="Mantenimiento preventivo">Mantenimiento preventivo</option>
              <option value="Pausada">Pausada</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Responsable de línea</label>
            <input
              className="form-control"
              value={form.responsable}
              onChange={(e) => setForm({ ...form, responsable: e.target.value })}
              disabled={!editable}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Meta diaria (unidades)</label>
            <input
              type="number"
              min="1"
              className="form-control"
              value={form.metaDiaria}
              onChange={(e) => setForm({ ...form, metaDiaria: e.target.value })}
              disabled={!editable}
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Turno actual</label>
            <input
              className="form-control"
              value={form.turnoActual}
              onChange={(e) => setForm({ ...form, turnoActual: e.target.value })}
              disabled={!editable}
            />
          </div>

          <div className="form-group full">
            <label className="form-label">Observaciones operativas</label>
            <textarea
              rows={3}
              className="form-control"
              value={form.observaciones}
              onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
              disabled={!editable}
            />
          </div>

          {editable && (
            <div className="form-group full" style={{ alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                Guardar cambios de {selectedLine.nombre}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Productos y producciones asociadas a la línea seleccionada */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Productos en {selectedLine.nombre}</h3>
              <p className="card-desc">Catálogo asignado a esta línea</p>
            </div>
          </div>
          {lineProducts.length === 0 ? (
            <div className="empty-state">No hay productos registrados en esta línea.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Producto</th>
                    <th>Stock actual</th>
                  </tr>
                </thead>
                <tbody>
                  {lineProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="code-chip">{p.id}</span>
                      </td>
                      <td>{p.nombre}</td>
                      <td>
                        <strong>{p.stockActual}</strong> {p.unidadSalida}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Historial de producción</h3>
              <p className="card-desc">Lotes fabricados en {selectedLine.nombre}</p>
            </div>
          </div>
          {lineProductions.length === 0 ? (
            <div className="empty-state">Aún no se registran producciones en esta línea.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Producto</th>
                    <th>Consumo</th>
                    <th>Producido</th>
                  </tr>
                </thead>
                <tbody>
                  {lineProductions.map((pr) => (
                    <tr key={pr.id}>
                      <td>
                        <span className="code-chip">{pr.id}</span>
                      </td>
                      <td>
                        <div>{getProductName(pr.productoId)}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pr.fechaHora}</div>
                      </td>
                      <td>{pr.cantidadMateriaPrimaKg} kg</td>
                      <td>
                        <strong>{pr.cantidadProducida}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

