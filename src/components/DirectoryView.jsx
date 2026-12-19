import React, { useMemo, useState } from 'react';
import { Building2, Handshake, Download, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportToExcel } from '../utils/exportExcel';

export default function DirectoryView() {
  const { data, notify } = useApp();
  const [tab, setTab] = useState('empresas');

  // Filtros HU-21 (Empresas) y HU-20 (Proveedores)
  const [empFilter, setEmpFilter] = useState({ id: '', nombre: '', fecha: '' });
  const [prvFilter, setPrvFilter] = useState({ id: '', nombre: '', fecha: '' });

  const filteredEmpresas = useMemo(() => {
    return data.empresas.filter((e) => {
      const okId = !empFilter.id || e.id.toLowerCase().includes(empFilter.id.trim().toLowerCase());
      const okName =
        !empFilter.nombre || e.nombre.toLowerCase().includes(empFilter.nombre.trim().toLowerCase());
      const okDate = !empFilter.fecha || e.fechaRegistro === empFilter.fecha;
      return okId && okName && okDate;
    });
  }, [data.empresas, empFilter]);

  const filteredProveedores = useMemo(() => {
    return data.proveedores.filter((p) => {
      const okId = !prvFilter.id || p.id.toLowerCase().includes(prvFilter.id.trim().toLowerCase());
      const okName =
        !prvFilter.nombre || p.nombre.toLowerCase().includes(prvFilter.nombre.trim().toLowerCase());
      const okDate = !prvFilter.fecha || p.fechaRegistro === prvFilter.fecha;
      return okId && okName && okDate;
    });
  }, [data.proveedores, prvFilter]);

  // HU-24: Descargar empresas en Excel
  const handleExportEmpresas = () => {
    const rows = filteredEmpresas.map((e) => ({
      ID: e.id,
      Empresa: e.nombre,
      NIT: e.nit,
      Sector: e.sector,
      Contacto: e.contacto,
      Ciudad: e.ciudad,
      'Fecha Registro': e.fechaRegistro,
    }));
    const res = exportToExcel({ rows, fileName: 'ASOSI_Empresas', sheetName: 'Empresas' });
    notify(res.message, res.ok ? 'success' : 'warning');
  };

  // HU-25: Descargar proveedores en Excel
  const handleExportProveedores = () => {
    const rows = filteredProveedores.map((p) => ({
      ID: p.id,
      Proveedor: p.nombre,
      Contacto: p.contacto,
      Teléfono: p.telefono,
      Ciudad: p.ciudad,
      'Material Principal': p.materialPrincipal,
      'Fecha Registro': p.fechaRegistro,
    }));
    const res = exportToExcel({ rows, fileName: 'ASOSI_Proveedores', sheetName: 'Proveedores' });
    notify(res.message, res.ok ? 'success' : 'warning');
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'empresas' ? 'active' : ''}`}
            onClick={() => setTab('empresas')}
          >
            <Building2 size={16} />
            Empresas ({data.empresas.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'proveedores' ? 'active' : ''}`}
            onClick={() => setTab('proveedores')}
          >
            <Handshake size={16} />
            Proveedores ({data.proveedores.length})
          </button>
        </div>

        <button
          type="button"
          className="btn btn-soft"
          onClick={tab === 'empresas' ? handleExportEmpresas : handleExportProveedores}
        >
          <Download size={16} />
          Descargar Excel (.xlsx)
        </button>
      </div>

      {/* EMPRESAS (HU-21, HU-24) */}
      {tab === 'empresas' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Consulta de empresas</h2>
              <p className="card-desc">
                Localiza empresas registradas por ID, nombre o fecha de registro y exporta los resultados a
                Excel.
              </p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="form-group">
              <label className="form-label">Buscar por ID</label>
              <input
                className="form-control"
                placeholder="Ej. EMP-001"
                value={empFilter.id}
                onChange={(e) => setEmpFilter({ ...empFilter, id: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por nombre</label>
              <input
                className="form-control"
                placeholder="Ej. Distribuidora, Alimentos..."
                value={empFilter.nombre}
                onChange={(e) => setEmpFilter({ ...empFilter, nombre: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por fecha</label>
              <input
                type="date"
                className="form-control"
                value={empFilter.fecha}
                onChange={(e) => setEmpFilter({ ...empFilter, fecha: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => setEmpFilter({ id: '', nombre: '', fecha: '' })}
            >
              <RotateCcw size={15} />
              Limpiar
            </button>
          </div>

          {filteredEmpresas.length === 0 ? (
            <div className="empty-state">No se encontraron empresas que coincidan con tu búsqueda.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Empresa</th>
                    <th>NIT</th>
                    <th>Sector</th>
                    <th>Contacto</th>
                    <th>Ciudad</th>
                    <th>Fecha registro</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmpresas.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <span className="code-chip">{e.id}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{e.nombre}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{e.nit}</td>
                      <td>{e.sector}</td>
                      <td>{e.contacto}</td>
                      <td>{e.ciudad}</td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                        {e.fechaRegistro}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PROVEEDORES (HU-20, HU-25) */}
      {tab === 'proveedores' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Consulta de proveedores</h2>
              <p className="card-desc">
                Localiza proveedores por ID, nombre o fecha de registro y exporta la lista a Excel.
              </p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="form-group">
              <label className="form-label">Buscar por ID</label>
              <input
                className="form-control"
                placeholder="Ej. PRV-001"
                value={prvFilter.id}
                onChange={(e) => setPrvFilter({ ...prvFilter, id: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por nombre</label>
              <input
                className="form-control"
                placeholder="Ej. Polímeros, Fibras..."
                value={prvFilter.nombre}
                onChange={(e) => setPrvFilter({ ...prvFilter, nombre: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Buscar por fecha</label>
              <input
                type="date"
                className="form-control"
                value={prvFilter.fecha}
                onChange={(e) => setPrvFilter({ ...prvFilter, fecha: e.target.value })}
              />
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => setPrvFilter({ id: '', nombre: '', fecha: '' })}
            >
              <RotateCcw size={15} />
              Limpiar
            </button>
          </div>

          {filteredProveedores.length === 0 ? (
            <div className="empty-state">No se encontraron proveedores que coincidan con tu búsqueda.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Proveedor</th>
                    <th>Material principal</th>
                    <th>Contacto</th>
                    <th>Teléfono</th>
                    <th>Ciudad</th>
                    <th>Fecha registro</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProveedores.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="code-chip">{p.id}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{p.nombre}</td>
                      <td>{p.materialPrincipal}</td>
                      <td>{p.contacto}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{p.telefono}</td>
                      <td>{p.ciudad}</td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                        {p.fechaRegistro}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}

