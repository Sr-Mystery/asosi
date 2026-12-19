import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_DATA } from '../data/seedData';

const STORAGE_KEY = 'asosi_prototipo_beta_v1';
const SESSION_KEY = 'asosi_prototipo_session_v1';

const AppContext = createContext(null);

function formatNow() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function nextCode(prefix, list) {
  const nums = list
    .map((item) => {
      const m = String(item.id || '').match(/(\d+)$/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
}

function loadInitialData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore corrupted storage
  }
  return structuredClone(INITIAL_DATA);
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadInitialData);
  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      return localStorage.getItem(SESSION_KEY) || null;
    } catch {
      return null;
    }
  });
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota error
    }
  }, [data]);

  useEffect(() => {
    try {
      if (currentUserId) localStorage.setItem(SESSION_KEY, currentUserId);
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, [currentUserId]);

  const currentUser = data.users.find((u) => u.id === currentUserId) || null;
  const isAdmin = currentUser?.rol === 'admin';

  const notify = (message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const canEditLine = (lineaId) => {
    if (!currentUser) return false;
    if (currentUser.rol === 'admin') return true;
    return currentUser.lineaAsignada === lineaId;
  };

  // HU-01: Iniciar sesión
  const login = (email, password) => {
    const normalized = String(email || '').trim().toLowerCase();
    const found = data.users.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!found) {
      return {
        ok: false,
        message: 'Credenciales incorrectas. Verifica tu correo y contraseña.',
      };
    }
    setCurrentUserId(found.id);
    notify(`Bienvenido(a), ${found.nombre}`, 'success');
    return { ok: true, user: found };
  };

  const logout = () => {
    setCurrentUserId(null);
    notify('Sesión cerrada correctamente.', 'info');
  };

  // HU-26: Cambiar contraseña propia
  const changeOwnPassword = (currentPassword, newPassword) => {
    if (!currentUser) return { ok: false, message: 'No hay sesión activa.' };
    if (currentUser.password !== currentPassword) {
      return { ok: false, message: 'La contraseña actual no es correcta.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return {
        ok: false,
        message: 'La nueva contraseña debe tener al menos 6 caracteres.',
      };
    }
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, password: newPassword } : u
      ),
    }));
    notify('Tu contraseña se actualizó correctamente.', 'success');
    return { ok: true };
  };

  // HU-02 & HU-03: Crear usuario normal o administrador
  const createUser = ({ nombre, email, password, rol, lineaAsignada }) => {
    if (!isAdmin) return { ok: false, message: 'Solo un administrador puede crear cuentas.' };
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!nombre?.trim() || !cleanEmail || !password?.trim()) {
      return { ok: false, message: 'Completa todos los campos obligatorios.' };
    }
    if (data.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, message: 'Ya existe una cuenta registrada con ese correo.' };
    }
    const newUser = {
      id: nextCode('USR', data.users),
      nombre: nombre.trim(),
      email: cleanEmail,
      password: password.trim(),
      rol: rol === 'admin' ? 'admin' : 'user',
      lineaAsignada: rol === 'admin' ? null : lineaAsignada || 'L1',
      fechaCreacion: todayISO(),
    };
    setData((prev) => ({ ...prev, users: [...prev.users, newUser] }));
    notify(
      `${newUser.rol === 'admin' ? 'Administrador' : 'Usuario'} "${newUser.nombre}" creado.`,
      'success'
    );
    return { ok: true, user: newUser };
  };

  // HU-04 & HU-05: Eliminar usuario normal o administrador
  const deleteUser = (userId) => {
    if (!isAdmin) return { ok: false, message: 'No tienes permisos para eliminar usuarios.' };
    const target = data.users.find((u) => u.id === userId);
    if (!target) return { ok: false, message: 'Usuario no encontrado.' };
    if (target.id === currentUser.id) {
      return {
        ok: false,
        message: 'No puedes eliminar tu propia cuenta mientras tienes sesión activa.',
      };
    }
    if (target.rol === 'admin') {
      const adminCount = data.users.filter((u) => u.rol === 'admin').length;
      if (adminCount <= 1) {
        return {
          ok: false,
          message: 'Debe existir al menos un administrador activo en el sistema.',
        };
      }
    }
    setData((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
    }));
    notify(`Cuenta "${target.nombre}" eliminada del sistema.`, 'success');
    return { ok: true };
  };

  // HU-09: Asignar línea productiva a un usuario normal
  const assignLineToUser = (userId, lineaId) => {
    if (!isAdmin) return { ok: false, message: 'Solo un administrador puede asignar líneas.' };
    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId && u.rol === 'user' ? { ...u, lineaAsignada: lineaId } : u
      ),
    }));
    notify('Permiso de línea productiva actualizado.', 'success');
    return { ok: true };
  };

  // HU-10, HU-11, HU-12, HU-13, HU-14: Editar línea productiva respetando permisos
  const updateLine = (lineaId, updates) => {
    if (!canEditLine(lineaId)) {
      notify('No tienes permiso para editar esta línea productiva.', 'error');
      return { ok: false, message: 'Sin permiso de edición en esta línea.' };
    }
    setData((prev) => ({
      ...prev,
      lineas: prev.lineas.map((l) =>
        l.id === lineaId
          ? {
              ...l,
              area: updates.area?.trim() || l.area,
              estado: updates.estado || l.estado,
              responsable: updates.responsable?.trim() || l.responsable,
              metaDiaria: Number(updates.metaDiaria) || l.metaDiaria,
              turnoActual: updates.turnoActual?.trim() || l.turnoActual,
              observaciones: updates.observaciones ?? l.observaciones,
              ultimaActualizacion: formatNow(),
            }
          : l
      ),
    }));
    notify('Información de la línea guardada correctamente.', 'success');
    return { ok: true };
  };

  // HU-06: Crear producto (Admin)
  const createProduct = ({ nombre, lineaId, unidadSalida, stockActual, descripcion }) => {
    if (!isAdmin) return { ok: false, message: 'Solo un administrador puede crear productos.' };
    if (!nombre?.trim()) return { ok: false, message: 'Ingresa el nombre del producto.' };
    const nuevo = {
      id: nextCode('PRD', data.productos),
      nombre: nombre.trim(),
      lineaId: lineaId || 'L1',
      unidadSalida: unidadSalida?.trim() || 'unidades',
      stockActual: Math.max(0, Number(stockActual) || 0),
      descripcion: descripcion?.trim() || '',
      fechaRegistro: todayISO(),
      rendimiento: null,
    };
    setData((prev) => ({ ...prev, productos: [nuevo, ...prev.productos] }));
    notify(`Producto "${nuevo.nombre}" registrado (${nuevo.id}).`, 'success');
    return { ok: true, producto: nuevo };
  };

  // HU-07: Crear materia prima en kg (Admin)
  const createRawMaterial = ({ nombre, proveedorId, stockKg, stockMinimoKg }) => {
    if (!isAdmin) return { ok: false, message: 'Solo un administrador puede crear materias primas.' };
    if (!nombre?.trim()) return { ok: false, message: 'Ingresa el nombre de la materia prima.' };
    const nueva = {
      id: nextCode('MP', data.materiasPrimas),
      nombre: nombre.trim(),
      proveedorId: proveedorId || data.proveedores[0]?.id || '',
      stockKg: Math.max(0, Number(stockKg) || 0),
      stockMinimoKg: Math.max(0, Number(stockMinimoKg) || 50),
      unidad: 'kg',
      fechaRegistro: todayISO(),
    };
    setData((prev) => ({ ...prev, materiasPrimas: [nueva, ...prev.materiasPrimas] }));
    notify(`Materia prima "${nueva.nombre}" registrada en kg (${nueva.id}).`, 'success');
    return { ok: true, materiaPrima: nueva };
  };

  // HU-08: Definir materias primas y rendimiento de un producto (Admin)
  const saveProductYield = (productId, { cantidadProductoObtenido, insumos }) => {
    if (!isAdmin) return { ok: false, message: 'Solo un administrador puede definir rendimientos.' };
    const validInsumos = (insumos || []).filter(
      (i) => i.materiaPrimaId && Number(i.cantidadKg) > 0
    );
    if (!Number(cantidadProductoObtenido) || validInsumos.length === 0) {
      return {
        ok: false,
        message: 'Define al menos una materia prima (en kg) y la cantidad de producto obtenida.',
      };
    }
    setData((prev) => ({
      ...prev,
      productos: prev.productos.map((p) =>
        p.id === productId
          ? {
              ...p,
              rendimiento: {
                cantidadProductoObtenido: Number(cantidadProductoObtenido),
                insumos: validInsumos.map((i) => ({
                  materiaPrimaId: i.materiaPrimaId,
                  cantidadKg: Number(i.cantidadKg),
                })),
              },
            }
          : p
      ),
    }));
    notify('Rendimiento y composición del producto guardados.', 'success');
    return { ok: true };
  };

  // HU-15: Registrar producción (+ opción automática para HU-16)
  const registerProduction = ({
    productoId,
    lineaId,
    materiaPrimaId,
    cantidadMateriaPrimaKg,
    cantidadProducida,
    notas,
    registrarSalidaAutomatica = true,
  }) => {
    if (!canEditLine(lineaId)) {
      return { ok: false, message: 'No tienes permiso para registrar producción en esta línea.' };
    }
    const kg = Number(cantidadMateriaPrimaKg);
    const qty = Number(cantidadProducida);
    if (!productoId || !materiaPrimaId || kg <= 0 || qty <= 0) {
      return {
        ok: false,
        message: 'Completa producto, materia prima, cantidad en kg y unidades producidas.',
      };
    }

    const mp = data.materiasPrimas.find((m) => m.id === materiaPrimaId);
    if (registrarSalidaAutomatica && mp && mp.stockKg < kg) {
      return {
        ok: false,
        message: `Stock insuficiente de ${mp.nombre} (disponible: ${mp.stockKg} kg).`,
      };
    }

    const now = formatNow();
    const newProdId = nextCode('PRO', data.producciones);
    const newProduction = {
      id: newProdId,
      productoId,
      lineaId,
      materiaPrimaId,
      cantidadMateriaPrimaKg: kg,
      cantidadProducida: qty,
      fechaHora: now,
      usuarioNombre: currentUser.nombre,
      notas: notas?.trim() || '',
    };

    setData((prev) => {
      const updatedProductos = prev.productos.map((p) =>
        p.id === productoId ? { ...p, stockActual: p.stockActual + qty } : p
      );

      let updatedMaterias = prev.materiasPrimas;
      let updatedSalidasMp = prev.salidasMateriaPrima;

      if (registrarSalidaAutomatica) {
        updatedMaterias = prev.materiasPrimas.map((m) =>
          m.id === materiaPrimaId ? { ...m, stockKg: Math.max(0, +(m.stockKg - kg).toFixed(2)) } : m
        );
        const newSmp = {
          id: nextCode('SMP', prev.salidasMateriaPrima),
          materiaPrimaId,
          cantidadKg: kg,
          productoId,
          produccionId: newProdId,
          lineaId,
          fechaHora: now,
          usuarioNombre: currentUser.nombre,
          observacion: `Salida automática por producción ${newProdId}`,
        };
        updatedSalidasMp = [newSmp, ...prev.salidasMateriaPrima];
      }

      return {
        ...prev,
        productos: updatedProductos,
        materiasPrimas: updatedMaterias,
        producciones: [newProduction, ...prev.producciones],
        salidasMateriaPrima: updatedSalidasMp,
      };
    });

    notify(
      registrarSalidaAutomatica
        ? `Producción ${newProdId} y salida de ${kg} kg registradas.`
        : `Producción ${newProdId} registrada.`,
      'success'
    );
    return { ok: true, production: newProduction };
  };

  // HU-16: Registrar salida manual de materia prima
  const registerRawMaterialExit = ({
    materiaPrimaId,
    cantidadKg,
    productoId,
    lineaId,
    fechaHora,
    observacion,
  }) => {
    if (!canEditLine(lineaId)) {
      return { ok: false, message: 'No tienes permiso para registrar salidas en esta línea.' };
    }
    const kg = Number(cantidadKg);
    if (!materiaPrimaId || !productoId || kg <= 0) {
      return { ok: false, message: 'Completa la materia prima, el producto asociado y la cantidad en kg.' };
    }
    const mp = data.materiasPrimas.find((m) => m.id === materiaPrimaId);
    if (mp && mp.stockKg < kg) {
      return { ok: false, message: `Stock insuficiente (disponible: ${mp.stockKg} kg).` };
    }
    const nuevaSalida = {
      id: nextCode('SMP', data.salidasMateriaPrima),
      materiaPrimaId,
      cantidadKg: kg,
      productoId,
      produccionId: null,
      lineaId,
      fechaHora: fechaHora ? fechaHora.replace('T', ' ') : formatNow(),
      usuarioNombre: currentUser.nombre,
      observacion: observacion?.trim() || 'Retiro manual para producción',
    };
    setData((prev) => ({
      ...prev,
      materiasPrimas: prev.materiasPrimas.map((m) =>
        m.id === materiaPrimaId ? { ...m, stockKg: Math.max(0, +(m.stockKg - kg).toFixed(2)) } : m
      ),
      salidasMateriaPrima: [nuevaSalida, ...prev.salidasMateriaPrima],
    }));
    notify(`Salida de ${kg} kg registrada (${nuevaSalida.id}).`, 'success');
    return { ok: true };
  };

  // HU-17: Registrar salida de producto vendido
  const registerProductSaleExit = ({
    productoId,
    cantidad,
    tipoDestinatario,
    destinatarioNombre,
    fechaHora,
    observacion,
  }) => {
    const qty = Number(cantidad);
    const prod = data.productos.find((p) => p.id === productoId);
    if (!prod) return { ok: false, message: 'Selecciona un producto válido.' };
    if (!canEditLine(prod.lineaId)) {
      return {
        ok: false,
        message: 'Solo puedes despachar productos pertenecientes a tu línea productiva asignada.',
      };
    }
    if (qty <= 0 || !destinatarioNombre?.trim()) {
      return { ok: false, message: 'Indica una cantidad válida y el destinatario de la entrega.' };
    }
    if (prod.stockActual < qty) {
      return {
        ok: false,
        message: `Stock insuficiente de ${prod.nombre} (disponible: ${prod.stockActual} ${prod.unidadSalida}).`,
      };
    }
    const salida = {
      id: nextCode('SPV', data.salidasProducto),
      productoId,
      cantidad: qty,
      tipoDestinatario: tipoDestinatario || 'Empresa',
      destinatarioNombre: destinatarioNombre.trim(),
      fechaHora: fechaHora ? fechaHora.replace('T', ' ') : formatNow(),
      usuarioNombre: currentUser.nombre,
      observacion: observacion?.trim() || '',
    };
    setData((prev) => ({
      ...prev,
      productos: prev.productos.map((p) =>
        p.id === productoId ? { ...p, stockActual: p.stockActual - qty } : p
      ),
      salidasProducto: [salida, ...prev.salidasProducto],
    }));
    notify(`Despacho ${salida.id} registrado para ${salida.destinatarioNombre}.`, 'success');
    return { ok: true };
  };

  const resetDemoData = () => {
    const fresh = structuredClone(INITIAL_DATA);
    setData(fresh);
    if (currentUserId && !fresh.users.some((u) => u.id === currentUserId)) {
      setCurrentUserId(null);
    }
    notify('Datos de demostración restaurados al estado inicial.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        data,
        currentUser,
        isAdmin,
        canEditLine,
        login,
        logout,
        changeOwnPassword,
        createUser,
        deleteUser,
        assignLineToUser,
        updateLine,
        createProduct,
        createRawMaterial,
        saveProductYield,
        registerProduction,
        registerRawMaterialExit,
        registerProductSaleExit,
        resetDemoData,
        notify,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}

