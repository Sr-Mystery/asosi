import React, { useMemo, useState } from 'react';
import {
  Boxes,
  Scale,
  Plus,
  Download,
  SlidersHorizontal,
  X,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToExcel } from '../utils/exportExcel';

export default function CatalogView() {
  const {
    data,
    isAdmin,
    createProduct,
    createRawMaterial,
    saveProductYield,
    notify,
  } = useApp();

  const [tab, setTab] = useState('productos');

  // Filtros HU-18 (Productos)
  const [prodFilter, setProdFilter] = useState({ id: '', nombre: '', fecha: '' });

  // Filtros HU-19 (Materias primas)
  const [mpFilter, setMpFilter] = useState({ id: '', nombre: '', fecha: '' });

  // Modales Admin (HU-06, HU-07, HU-08)
  const [showNewProd, setShowNewProd] = useState(false);
  const [newProd, setNewProd] = useState({
    nombre: '',
    lineaId: 'L1',
    unidadSalida: 'unidades',
    stockActual: '0',
    descripcion: '',
  });

  const [showNewMp, setShowNewMp] = useState(false);
  const [newMp, setNewMp] = useState({
    nombre: '',
    proveedorId: data.proveedores[0]?.id || '',
    stockKg: '100',
    stockMinimoKg: '50',
  });

  const [yieldProduct, setYieldProduct] = useState(null);
  const [yieldForm, setYieldForm] = useState({
    cantidadProductoObtenido: '100',
    insumos: [{ materiaPrimaId: '', cantidadKg: '25' }],
  });

  const getLineName = (id) => data.lineas.find((l) => l.id === id)?.nombre || id;
  const getMpName = (id) => data.materiasPrimas.find((m) => m.id === id)?.nombre || id;
  const getProviderName = (id) => data.proveedores.find((p) => p.id === id)?.nombre || '—';

  const filteredProducts = useMemo(() => {
    return data.productos.filter((p) => {
      const okId = !prodFilter.id || p.id.toLowerCase().includes(prodFilter.id.trim().toLowerCase());
      const okName =
        !prodFilter.nombre || p.nombre.toLowerCase().includes(prodFilter.nombre.trim().toLowerCase());
      const okDate = !prodFilter.fecha || p.fechaRegistro === prodFilter.fecha;
      return okId && okName && okDate;
    });
  }, [data.productos, prodFilter]);

  const filteredMaterials = useMemo(() => {
    return data.materiasPrimas.filter((m) => {
      const okId = !mpFilter.id || m.id.toLowerCase().includes(mpFilter.id.trim().toLowerCase());
      const okName =
        !mpFilter.nombre || m.nombre.toLowerCase().includes(mpFilter.nombre.trim().toLowerCase());
      const okDate = !mpFilter.fecha || m.fechaRegistro === mpFilter.fecha;
      return okId && okName && okDate;
    });
  }, [data.materiasPrimas, mpFilter]);

  // HU-22: Descargar productos en Excel
  const handleExportProducts = () => {
    const rows = filteredProducts.map((p) => ({
      ID: p.id,
      Producto: p.nombre,
      'Línea Productiva': getLineName(p.lineaId),
      'Stock Actual': p.stockActual,
      Unidad: p.unidadSalida,
      Rendimiento: p.rendimiento
        ? `${p.rendimiento.insumos
            .map((i) => `${i.cantidadKg} kg ${getMpName(i.materiaPrimaId)}`)
            .join(' + ')} → ${p.rendimiento.cantidadProductoObtenido} ${p.unidadSalida}`
        : 'Sin definir',
      'Fecha Registro': p.fechaRegistro,
    }));
    const res = exportToExcel({ rows, fileName: 'ASOSI_Productos', sheetName: 'Productos' });
    notify(res.message, res.ok ? 'success' : 'warning');
  };

  // HU-23: Descargar materias primas en Excel
  const handleExportMaterials = () => {
    const rows = filteredMaterials.map((m) => ({
      ID: m.id,
      'Materia Prima': m.nombre,
      Proveedor: getProviderName(m.proveedorId),
      'Cantidad Disponible': m.stockKg,
      'Unidad de Manejo': 'kg',
      'Stock Mínimo (kg)': m.stockMinimoKg,
      'Fecha Registro': m.fechaRegistro,
    }));
    const res = exportToExcel({
      rows,
      fileName: 'ASOSI_Materias_Primas',
      sheetName: 'Materias Primas',
    });
    notify(res.message, res.ok ? 'success' : 'warning');
  };

  const openYieldModal = (prod) => {
    setYieldProduct(prod);
    if (prod.rendimiento) {
      setYieldForm({
        cantidadProductoObtenido: String(prod.rendimiento.cantidadProductoObtenido),
        insumos: prod.rendimiento.insumos.map((i) => ({
          materiaPrimaId: i.materiaPrimaId,
          cantidadKg: String(i.cantidadKg),
        })),
      });
    } else {
      setYieldForm({
        cantidadProductoObtenido: '100',
        insumos: [{ materiaPrimaId: data.materiasPrimas[0]?.id || '', cantidadKg: '25' }],
      });
    }
  };

  const handleSaveYield = (e) => {
    e.preventDefault();
    const res = saveProductYield(yieldProduct.id, yieldForm);
    if (res.ok) setYieldProduct(null);
    else notify(res.message, 'error');
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    const res = createProduct(newProd);
    if (res.ok) {
      setShowNewProd(false);
      setNewProd({ nombre: '', lineaId: 'L1', unidadSalida: 'unidades', stockActual: '0', descripcion: '' });
    } else notify(res.message, 'error');
  };

  const handleCreateMp = (e) => {
    e.preventDefault();
    const res = createRawMaterial(newMp);
    if (res.ok) {
      setShowNewMp(false);
      setNewMp({ nombre: '', proveedorId: data.proveedores[0]?.id || '', stockKg: '100', stockMinimoKg: '50' });
    } else notify(res.message, 'error');
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'productos' ? 'active' : ''}`}
            onClick={() => setTab('productos')}
          >
            <Boxes size={16} />
            Productos ({data.productos.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'materias' ? 'active' : ''}`}
            onClick={() => setTab('materias')}
          >
            <Scale size={16} />
            Materias primas en kg ({data.materiasPrimas.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {tab === 'productos' ? (
            <>
              <button type="button" className="btn btn-soft" onClick={handleExportProducts}>
                <Download size={16} />
                Descargar Excel (.xlsx)
              </button>
              {isAdmin && (
                <button type="button" className="btn btn-primary" onClick={() => setShowNewProd(true)}>
                  <Plus size={16} />
                  Nuevo producto
                </button>
              )}
            </>
          ) : (
            <>
              <button type="button" className="btn btn-soft" onClick={handleExportMaterials}>
                <Download size={16} />
                Descargar Excel (.xlsx)
              </button>
              {isAdmin && (
                <button type="button" className="btn btn-primary" onClick={() => setShowNewMp(true)}>
                  <Plus size={16} />
                  Nueva materia prima
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* PRODUCTOS (HU-06, HU-08, HU-18, HU-22) */}
      {tab === 'productos' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Catálogo de productos y rendimientos</h2>
              <p className="card-desc">
                Busca por ID, nombre o fecha de registro. El administrador puede crear productos y definir su
                rendimiento en materia prima (kg).
              </p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="form-group">
              <label className="form-label">Buscar por ID</label>
              <input
                className="form-control"
                placeholder="Ej. PRD-001"
                value={prodFilter.id}
                onChange={(e) => setProdFilter({ ...prodFilter, id: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por nombre</label>
              <input
                className="form-control"
                placeholder="Ej. Contenedor, Lámina..."
                value={prodFilter.nombre}
                onChange={(e) => setProdFilter({ ...prodFilter, nombre: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por fecha</label>
              <input
                type="date"
                className="form-control"
                value={prodFilter.fecha}
                onChange={(e) => setProdFilter({ ...prodFilter, fecha: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => setProdFilter({ id: '', nombre: '', fecha: '' })}
            >
              <RotateCcw size={15} />
              Limpiar
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="empty-state">No se encontraron productos con esos criterios de búsqueda.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Producto</th>
                    <th>Línea</th>
                    <th>Stock</th>
                    <th>Composición / Rendimiento</th>
                    <th>Fecha registro</th>
                    {isAdmin && <th>Acción</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="code-chip">{p.id}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.nombre}</div>
                        {p.descripcion && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {p.descripcion}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge badge-neutral">{p.lineaId}</span>
                      </td>
                      <td>
                        <strong>{p.stockActual}</strong> {p.unidadSalida}
                      </td>
                      <td>
                        {p.rendimiento ? (
                          <div style={{ fontSize: '0.82rem' }}>
                            <div>
                              {p.rendimiento.insumos
                                .map((i) => `${i.cantidadKg} kg ${getMpName(i.materiaPrimaId)}`)
                                .join(' + ')}
                            </div>
                            <div style={{ color: 'var(--primary)', fontWeight: 600 }}>
                              → {p.rendimiento.cantidadProductoObtenido} {p.unidadSalida}
                            </div>
                          </div>
                        ) : (
                          <span className="badge badge-warning">Sin definir</span>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                        {p.fechaRegistro}
                      </td>
                      {isAdmin && (
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-soft"
                            onClick={() => openYieldModal(p)}
                          >
                            <SlidersHorizontal size={14} />
                            Rendimiento
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MATERIAS PRIMAS (HU-07, HU-19, HU-23) */}
      {tab === 'materias' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Inventario de materias primas (kg)</h2>
              <p className="card-desc">
                Todas las materias primas recibidas se gestionan en kilogramos (kg). Busca por ID, nombre o
                fecha.
              </p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="form-group">
              <label className="form-label">Buscar por ID</label>
              <input
                className="form-control"
                placeholder="Ej. MP-001"
                value={mpFilter.id}
                onChange={(e) => setMpFilter({ ...mpFilter, id: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por nombre</label>
              <input
                className="form-control"
                placeholder="Ej. Resina, Polietileno..."
                value={mpFilter.nombre}
                onChange={(e) => setMpFilter({ ...mpFilter, nombre: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por fecha</label>
              <input
                type="date"
                className="form-control"
                value={mpFilter.fecha}
                onChange={(e) => setMpFilter({ ...mpFilter, fecha: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => setMpFilter({ id: '', nombre: '', fecha: '' })}
            >
              <RotateCcw size={15} />
              Limpiar
            </button>
          </div>

          {filteredMaterials.length === 0 ? (
            <div className="empty-state">No se encontraron materias primas con esos criterios.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Materia prima</th>
                    <th>Proveedor</th>
                    <th>Disponible</th>
                    <th>Estado stock</th>
                    <th>Fecha registro</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMaterials.map((m) => {
                    const low = m.stockKg <= m.stockMinimoKg;
                    return (
                      <tr key={m.id}>
                        <td>
                          <span className="code-chip">{m.id}</span>
                        </td>
                        <td style={{ fontWeight: 600 }}>{m.nombre}</td>
                        <td>{getProviderName(m.proveedorId)}</td>
                        <td>
                          <strong>{m.stockKg} kg</strong>
                        </td>
                        <td>
                          {low ? (
                            <span className="badge badge-warning">Bajo (mín. {m.stockMinimoKg} kg)</span>
                          ) : (
                            <span className="badge badge-success">Óptimo</span>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                          {m.fechaRegistro}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal HU-06: Crear producto */}
      {showNewProd && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">Registrar nuevo producto</h3>
              <button className="btn btn-sm" onClick={() => setShowNewProd(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="form-grid">
              <div className="form-group full">
                <label className="form-label">Nombre del producto</label>
                <input
                  className="form-control"
                  value={newProd.nombre}
                  onChange={(e) => setNewProd({ ...newProd, nombre: e.target.value })}
                  placeholder="Ej. Caja Plástica Plegable 15L"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Línea productiva</label>
                <select
                  className="form-control"
                  value={newProd.lineaId}
                  onChange={(e) => setNewProd({ ...newProd, lineaId: e.target.value })}
                >
                  {data.lineas.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Unidad de salida</label>
                <input
                  className="form-control"
                  value={newProd.unidadSalida}
                  onChange={(e) => setNewProd({ ...newProd, unidadSalida: e.target.value })}
                  placeholder="unidades, paquetes, cajas"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Stock inicial</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={newProd.stockActual}
                  onChange={(e) => setNewProd({ ...newProd, stockActual: e.target.value })}
                />
              </div>
              <div className="form-group full">
                <label className="form-label">Descripción breve</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={newProd.descripcion}
                  onChange={(e) => setNewProd({ ...newProd, descripcion: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div className="form-group full modal-footer" style={{ marginTop: 8 }}>
                <button type="button" className="btn" onClick={() => setShowNewProd(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal HU-07: Crear materia prima */}
      {showNewMp && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">Registrar nueva materia prima</h3>
              <button className="btn btn-sm" onClick={() => setShowNewMp(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateMp} className="form-grid">
              <div className="form-group full">
                <label className="form-label">Nombre de la materia prima</label>
                <input
                  className="form-control"
                  value={newMp.nombre}
                  onChange={(e) => setNewMp({ ...newMp, nombre: e.target.value })}
                  placeholder="Ej. Polipropileno Reciclado"
                  required
                />
              </div>
              <div className="form-group full">
                <label className="form-label">Proveedor principal</label>
                <select
                  className="form-control"
                  value={newMp.proveedorId}
                  onChange={(e) => setNewMp({ ...newMp, proveedorId: e.target.value })}
                >
                  {data.proveedores.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Cantidad inicial (kg)</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="form-control"
                  value={newMp.stockKg}
                  onChange={(e) => setNewMp({ ...newMp, stockKg: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Unidad de manejo</label>
                <input className="form-control" value="Kilogramos (kg)" disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Alerta de stock mínimo (kg)</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={newMp.stockMinimoKg}
                  onChange={(e) => setNewMp({ ...newMp, stockMinimoKg: e.target.value })}
                />
              </div>
              <div className="form-group full modal-footer" style={{ marginTop: 8 }}>
                <button type="button" className="btn" onClick={() => setShowNewMp(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar materia prima
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal HU-08: Definir materias primas y rendimiento */}
      {yieldProduct && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Definir rendimiento del producto</h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {yieldProduct.id} · {yieldProduct.nombre}
                </div>
              </div>
              <button className="btn btn-sm" onClick={() => setYieldProduct(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveYield} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">
                  Cantidad de producto que se obtiene ({yieldProduct.unidadSalida})
                </label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={yieldForm.cantidadProductoObtenido}
                  onChange={(e) =>
                    setYieldForm({ ...yieldForm, cantidadProductoObtenido: e.target.value })
                  }
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="form-label">Materias primas necesarias (en kg)</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-soft"
                    onClick={() =>
                      setYieldForm({
                        ...yieldForm,
                        insumos: [
                          ...yieldForm.insumos,
                          { materiaPrimaId: data.materiasPrimas[0]?.id || '', cantidadKg: '10' },
                        ],
                      })
                    }
                  >
                    <Plus size={14} />
                    Agregar materia prima
                  </button>
                </div>

                {yieldForm.insumos.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 120px auto',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <select
                      className="form-control"
                      value={item.materiaPrimaId}
                      onChange={(e) => {
                        const copy = [...yieldForm.insumos];
                        copy[idx].materiaPrimaId = e.target.value;
                        setYieldForm({ ...yieldForm, insumos: copy });
                      }}
                    >
                      {data.materiasPrimas.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.id} · {m.nombre}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.5"
                      min="0.1"
                      className="form-control"
                      placeholder="kg"
                      value={item.cantidadKg}
                      onChange={(e) => {
                        const copy = [...yieldForm.insumos];
                        copy[idx].cantidadKg = e.target.value;
                        setYieldForm({ ...yieldForm, insumos: copy });
                      }}
                      required
                    />
                    {yieldForm.insumos.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-soft"
                        onClick={() =>
                          setYieldForm({
                            ...yieldForm,
                            insumos: yieldForm.insumos.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setYieldProduct(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar rendimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

