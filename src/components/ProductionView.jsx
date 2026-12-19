import React, { useMemo, useState } from 'react';
import { Factory, ArrowDownToLine, Truck, PlusCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

function currentDateTimeLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function ProductionView() {
  const {
    data,
    isAdmin,
    currentUser,
    canEditLine,
    registerProduction,
    registerRawMaterialExit,
    registerProductSaleExit,
  } = useApp();

  const [activeTab, setActiveTab] = useState('produccion');

  // Líneas permitidas para este usuario
  const allowedLines = useMemo(
    () => data.lineas.filter((l) => canEditLine(l.id)),
    [data.lineas, currentUser]
  );

  const defaultLineId = allowedLines[0]?.id || 'L1';

  // HU-15 state
  const allowedProductsForProd = useMemo(
    () => data.productos.filter((p) => canEditLine(p.lineaId)),
    [data.productos, currentUser]
  );

  const [prodForm, setProdForm] = useState({
    lineaId: defaultLineId,
    productoId: allowedProductsForProd[0]?.id || data.productos[0]?.id || '',
    materiaPrimaId: data.materiasPrimas[0]?.id || '',
    cantidadMateriaPrimaKg: '25',
    cantidadProducida: '100',
    notas: '',
    registrarSalidaAutomatica: true,
  });
  const [prodError, setProdError] = useState('');

  // HU-16 state
  const [mpExitForm, setMpExitForm] = useState({
    lineaId: defaultLineId,
    materiaPrimaId: data.materiasPrimas[0]?.id || '',
    cantidadKg: '20',
    productoId: allowedProductsForProd[0]?.id || data.productos[0]?.id || '',
    fechaHora: currentDateTimeLocal(),
    observacion: '',
  });
  const [mpExitError, setMpExitError] = useState('');

  // HU-17 state
  const [saleForm, setSaleForm] = useState({
    productoId: allowedProductsForProd[0]?.id || data.productos[0]?.id || '',
    cantidad: '10',
    tipoDestinatario: 'Empresa',
    destinatarioNombre: data.empresas[0]?.nombre || '',
    fechaHora: currentDateTimeLocal(),
    observacion: '',
  });
  const [saleError, setSaleError] = useState('');

  const selectedProductForProd = data.productos.find((p) => p.id === prodForm.productoId);

  const handleProductChange = (newProdId) => {
    const found = data.productos.find((p) => p.id === newProdId);
    if (!found) {
      setProdForm((prev) => ({ ...prev, productoId: newProdId }));
      return;
    }
    const primerInsumo = found.rendimiento?.insumos?.[0];
    setProdForm((prev) => ({
      ...prev,
      productoId: newProdId,
      lineaId: canEditLine(found.lineaId) ? found.lineaId : prev.lineaId,
      materiaPrimaId: primerInsumo ? primerInsumo.materiaPrimaId : prev.materiaPrimaId,
      cantidadMateriaPrimaKg: primerInsumo
        ? String(primerInsumo.cantidadKg)
        : prev.cantidadMateriaPrimaKg,
      cantidadProducida: found.rendimiento
        ? String(found.rendimiento.cantidadProductoObtenido)
        : prev.cantidadProducida,
    }));
  };

  const handleSubmitProduction = (e) => {
    e.preventDefault();
    setProdError('');
    const res = registerProduction(prodForm);
    if (!res.ok) setProdError(res.message);
    else setProdForm((prev) => ({ ...prev, notas: '' }));
  };

  const handleSubmitMpExit = (e) => {
    e.preventDefault();
    setMpExitError('');
    const res = registerRawMaterialExit(mpExitForm);
    if (!res.ok) setMpExitError(res.message);
    else
      setMpExitForm((prev) => ({
        ...prev,
        fechaHora: currentDateTimeLocal(),
        observacion: '',
      }));
  };

  const handleSubmitSale = (e) => {
    e.preventDefault();
    setSaleError('');
    const res = registerProductSaleExit(saleForm);
    if (!res.ok) setSaleError(res.message);
    else
      setSaleForm((prev) => ({
        ...prev,
        fechaHora: currentDateTimeLocal(),
        observacion: '',
      }));
  };

  const getProductName = (id) => data.productos.find((p) => p.id === id)?.nombre || id;
  const getMpName = (id) => data.materiasPrimas.find((m) => m.id === id)?.nombre || id;
  const getLineName = (id) => data.lineas.find((l) => l.id === id)?.nombre || id;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'produccion' ? 'active' : ''}`}
            onClick={() => setActiveTab('produccion')}
          >
            <Factory size={16} />
            1. Registrar producción
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'salida-mp' ? 'active' : ''}`}
            onClick={() => setActiveTab('salida-mp')}
          >
            <ArrowDownToLine size={16} />
            2. Salida de materia prima (kg)
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'salida-venta' ? 'active' : ''}`}
            onClick={() => setActiveTab('salida-venta')}
          >
            <Truck size={16} />
            3. Salida de producto vendido
          </button>
        </div>
      </div>

      {/* TAB 1: HU-15 Registrar producción */}
      {activeTab === 'produccion' && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Nueva orden de producción</h2>
                <p className="card-desc">
                  Indica el producto a fabricar, la línea productiva, los kilogramos de materia prima y las
                  unidades producidas.
                </p>
              </div>
              {!isAdmin && (
                <span className="badge badge-info">
                  Línea permitida: {getLineName(currentUser.lineaAsignada)}
                </span>
              )}
            </div>

            {selectedProductForProd?.rendimiento && (
              <div className="info-banner" style={{ marginBottom: 16 }}>
                <Info size={17} />
                <span>
                  <strong>Rendimiento definido:</strong>{' '}
                  {selectedProductForProd.rendimiento.insumos
                    .map((i) => `${i.cantidadKg} kg de ${getMpName(i.materiaPrimaId)}`)
                    .join(' + ')}{' '}
                  →{' '}
                  <strong>
                    {selectedProductForProd.rendimiento.cantidadProductoObtenido}{' '}
                    {selectedProductForProd.unidadSalida}
                  </strong>
                  . Los valores se sugieren automáticamente y puedes ajustarlos.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmitProduction} className="form-grid">
              <div className="form-group">
                <label className="form-label">Producto a fabricar</label>
                <select
                  className="form-control"
                  value={prodForm.productoId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  required
                >
                  {(isAdmin ? data.productos : allowedProductsForProd).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} · {p.nombre} ({p.lineaId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Línea productiva</label>
                <select
                  className="form-control"
                  value={prodForm.lineaId}
                  onChange={(e) => setProdForm({ ...prodForm, lineaId: e.target.value })}
                  required
                >
                  {allowedLines.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre} — {l.area}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Materia prima utilizada</label>
                <select
                  className="form-control"
                  value={prodForm.materiaPrimaId}
                  onChange={(e) => setProdForm({ ...prodForm, materiaPrimaId: e.target.value })}
                  required
                >
                  {data.materiasPrimas.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id} · {m.nombre} (Disponible: {m.stockKg} kg)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Cantidad de materia prima (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.1"
                  className="form-control"
                  value={prodForm.cantidadMateriaPrimaKg}
                  onChange={(e) => setProdForm({ ...prodForm, cantidadMateriaPrimaKg: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Cantidad de producto a fabricar</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={prodForm.cantidadProducida}
                  onChange={(e) => setProdForm({ ...prodForm, cantidadProducida: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Observaciones (opcional)</label>
                <input
                  className="form-control"
                  value={prodForm.notas}
                  onChange={(e) => setProdForm({ ...prodForm, notas: e.target.value })}
                  placeholder="Ej. Lote turno mañana"
                />
              </div>

              <div className="form-group full">
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={prodForm.registrarSalidaAutomatica}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, registrarSalidaAutomatica: e.target.checked })
                    }
                  />
                  Registrar automáticamente la salida de materia prima en kg con fecha y hora (HU-16)
                </label>
              </div>

              {prodError && (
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
                    {prodError}
                  </div>
                </div>
              )}

              <div className="form-group full" style={{ alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  <PlusCircle size={16} />
                  Guardar producción
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Historial de producciones</h3>
                <p className="card-desc">Registro consolidado de fabricación</p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha y hora</th>
                    <th>Línea</th>
                    <th>Producto</th>
                    <th>Materia prima (kg)</th>
                    <th>Fabricado</th>
                    <th>Registró</th>
                  </tr>
                </thead>
                <tbody>
                  {data.producciones.map((pr) => (
                    <tr key={pr.id}>
                      <td>
                        <span className="code-chip">{pr.id}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{pr.fechaHora}</td>
                      <td>{pr.lineaId}</td>
                      <td>{getProductName(pr.productoId)}</td>
                      <td>
                        {getMpName(pr.materiaPrimaId)} · <strong>{pr.cantidadMateriaPrimaKg} kg</strong>
                      </td>
                      <td>
                        <strong>{pr.cantidadProducida}</strong>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{pr.usuarioNombre}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: HU-16 Salida de materia prima */}
      {activeTab === 'salida-mp' && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Registrar salida de materia prima</h2>
                <p className="card-desc">
                  Controla cada retiro de materia prima en kilogramos con producto asociado, fecha y hora.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitMpExit} className="form-grid">
              <div className="form-group">
                <label className="form-label">Materia prima</label>
                <select
                  className="form-control"
                  value={mpExitForm.materiaPrimaId}
                  onChange={(e) => setMpExitForm({ ...mpExitForm, materiaPrimaId: e.target.value })}
                  required
                >
                  {data.materiasPrimas.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id} · {m.nombre} (Disponible: {m.stockKg} kg)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Cantidad retirada (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.1"
                  className="form-control"
                  value={mpExitForm.cantidadKg}
                  onChange={(e) => setMpExitForm({ ...mpExitForm, cantidadKg: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Producto / proceso asociado</label>
                <select
                  className="form-control"
                  value={mpExitForm.productoId}
                  onChange={(e) => setMpExitForm({ ...mpExitForm, productoId: e.target.value })}
                  required
                >
                  {data.productos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} · {p.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Línea productiva</label>
                <select
                  className="form-control"
                  value={mpExitForm.lineaId}
                  onChange={(e) => setMpExitForm({ ...mpExitForm, lineaId: e.target.value })}
                  required
                >
                  {allowedLines.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Fecha y hora de salida</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={mpExitForm.fechaHora}
                  onChange={(e) => setMpExitForm({ ...mpExitForm, fechaHora: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Observación</label>
                <input
                  className="form-control"
                  value={mpExitForm.observacion}
                  onChange={(e) => setMpExitForm({ ...mpExitForm, observacion: e.target.value })}
                  placeholder="Ej. Reposición en tolva"
                />
              </div>

              {mpExitError && (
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
                    {mpExitError}
                  </div>
                </div>
              )}

              <div className="form-group full" style={{ alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  <ArrowDownToLine size={16} />
                  Registrar salida de materia prima
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Registro de salidas de materia prima</h3>
                <p className="card-desc">Consumos manuales y vinculados a producción</p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha y hora</th>
                    <th>Materia prima</th>
                    <th>Cantidad</th>
                    <th>Producto asociado</th>
                    <th>Línea</th>
                    <th>Responsable</th>
                  </tr>
                </thead>
                <tbody>
                  {data.salidasMateriaPrima.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <span className="code-chip">{s.id}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{s.fechaHora}</td>
                      <td>{getMpName(s.materiaPrimaId)}</td>
                      <td>
                        <strong>{s.cantidadKg} kg</strong>
                      </td>
                      <td>{getProductName(s.productoId)}</td>
                      <td>{s.lineaId}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{s.usuarioNombre}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* TAB 3: HU-17 Salida de producto vendido */}
      {activeTab === 'salida-venta' && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Registrar salida de producto vendido</h2>
                <p className="card-desc">
                  Indica el producto despachado, a quién se entrega (empresa, organización o persona particular)
                  y la fecha/hora exacta.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitSale} className="form-grid">
              <div className="form-group">
                <label className="form-label">Producto a despachar</label>
                <select
                  className="form-control"
                  value={saleForm.productoId}
                  onChange={(e) => setSaleForm({ ...saleForm, productoId: e.target.value })}
                  required
                >
                  {(isAdmin ? data.productos : allowedProductsForProd).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} · {p.nombre} (Stock: {p.stockActual} {p.unidadSalida})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Cantidad despachada</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={saleForm.cantidad}
                  onChange={(e) => setSaleForm({ ...saleForm, cantidad: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tipo de destinatario</label>
                <select
                  className="form-control"
                  value={saleForm.tipoDestinatario}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setSaleForm({
                      ...saleForm,
                      tipoDestinatario: nextType,
                      destinatarioNombre:
                        nextType === 'Empresa' ? data.empresas[0]?.nombre || '' : '',
                    });
                  }}
                >
                  <option value="Empresa">Empresa</option>
                  <option value="Organización">Organización</option>
                  <option value="Persona particular">Persona particular</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Nombre del destinatario</label>
                {saleForm.tipoDestinatario === 'Empresa' ? (
                  <select
                    className="form-control"
                    value={saleForm.destinatarioNombre}
                    onChange={(e) => setSaleForm({ ...saleForm, destinatarioNombre: e.target.value })}
                    required
                  >
                    {data.empresas.map((emp) => (
                      <option key={emp.id} value={emp.nombre}>
                        {emp.nombre} ({emp.id})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className="form-control"
                    value={saleForm.destinatarioNombre}
                    onChange={(e) => setSaleForm({ ...saleForm, destinatarioNombre: e.target.value })}
                    placeholder={
                      saleForm.tipoDestinatario === 'Organización'
                        ? 'Ej. Fundación o cooperativa'
                        : 'Ej. Nombre completo del comprador'
                    }
                    required
                  />
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Fecha y hora de despacho</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={saleForm.fechaHora}
                  onChange={(e) => setSaleForm({ ...saleForm, fechaHora: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Observación (opcional)</label>
                <input
                  className="form-control"
                  value={saleForm.observacion}
                  onChange={(e) => setSaleForm({ ...saleForm, observacion: e.target.value })}
                  placeholder="Ej. Remisión o nota de entrega"
                />
              </div>

              {saleError && (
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
                    {saleError}
                  </div>
                </div>
              )}

              <div className="form-group full" style={{ alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  <Truck size={16} />
                  Registrar salida de producto
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Historial de productos vendidos / despachados</h3>
                <p className="card-desc">Trazabilidad completa de entregas</p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha y hora</th>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Tipo</th>
                    <th>Destinatario</th>
                    <th>Registró</th>
                  </tr>
                </thead>
                <tbody>
                  {data.salidasProducto.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <span className="code-chip">{s.id}</span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{s.fechaHora}</td>
                      <td>{getProductName(s.productoId)}</td>
                      <td>
                        <strong>{s.cantidad}</strong>
                      </td>
                      <td>
                        <span className="badge badge-info">{s.tipoDestinatario}</span>
                      </td>
                      <td>{s.destinatarioNombre}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{s.usuarioNombre}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}

