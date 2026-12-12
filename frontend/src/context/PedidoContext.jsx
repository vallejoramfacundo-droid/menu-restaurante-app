import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

const PedidoContext = createContext();
const MAX_UNIDADES = 50;

const leerGuardado = (clave, valorPorDefecto) => {
  try {
    return JSON.parse(localStorage.getItem(clave)) ?? valorPorDefecto;
  } catch {
    return valorPorDefecto;
  }
};

const cargarPedido = (id) => ({
  id,
  seleccion: leerGuardado(`labrasa_seleccion_${id}`, []),
  mesa: leerGuardado(`labrasa_mesa_${id}`, null),
});

export const PedidoProvider = ({ children }) => {
  const { usuarioLogueado, esAdmin } = useAuth();
  const id = usuarioLogueado?._id || "invitado";
  const [pedido, setPedido] = useState(() => cargarPedido(id));
  if (pedido.id !== id) setPedido(cargarPedido(id));
  const { seleccion, mesa } = pedido;

  useEffect(() => {
    localStorage.setItem(`labrasa_seleccion_${pedido.id}`, JSON.stringify(pedido.seleccion));
    localStorage.setItem(`labrasa_mesa_${pedido.id}`, JSON.stringify(pedido.mesa));
  }, [pedido]);

  const actualizarSeleccion = (cambio) => setPedido((prev) => ({ ...prev, seleccion: cambio(prev.seleccion) }));

  const setMesa = (valor) => {
    const numero = Number(valor);
    setPedido((prev) => ({ ...prev, mesa: Number.isInteger(numero) && numero >= 1 && numero <= 50 ? numero : null }));
  };

  const agregarMenu = (menu) => {
    if (esAdmin) return { ok: false, mensaje: "El administrador no puede armar pedidos" };
    if (menu?.estado !== "disponible") return { ok: false, mensaje: "Este plato no está disponible" };
    actualizarSeleccion((items) =>
      items.some((item) => item._id === menu._id)
        ? items.map((item) => (item._id === menu._id ? { ...item, cantidad: Math.min(item.cantidad + 1, MAX_UNIDADES) } : item))
        : [...items, { _id: menu._id, nombre: menu.nombre, precio: menu.precio, imagen: menu.imagen, categoria: menu.categoria, cantidad: 1 }],
    );
    return { ok: true };
  };

  const restarMenu = (idMenu) =>
    actualizarSeleccion((items) =>
      items.map((item) => (item._id === idMenu ? { ...item, cantidad: item.cantidad - 1 } : item)).filter((item) => item.cantidad > 0),
    );

  const quitarMenu = (idMenu) => actualizarSeleccion((items) => items.filter((item) => item._id !== idMenu));

  const limpiarSeleccion = () => actualizarSeleccion(() => []);

  const { totalUnidades, costoTotal } = useMemo(
    () =>
      seleccion.reduce(
        (totales, item) => ({
          totalUnidades: totales.totalUnidades + item.cantidad,
          costoTotal: totales.costoTotal + item.precio * item.cantidad,
        }),
        { totalUnidades: 0, costoTotal: 0 },
      ),
    [seleccion],
  );

  return (
    <PedidoContext.Provider
      value={{ seleccion, mesa, setMesa, totalUnidades, costoTotal, agregarMenu, restarMenu, quitarMenu, limpiarSeleccion }}
    >
      {children}
    </PedidoContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const usePedido = () => {
  const ctx = useContext(PedidoContext);
  if (!ctx) throw new Error("usePedido debe usarse dentro de PedidoProvider");
  return ctx;
};
