import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loginUsuarioAPI, logoutUsuarioAPI, obtenerPerfilAPI } from "../helpers/usuariosApi";

const AuthContext = createContext();
const DEMO_SESSION_KEY = "labrasa_demo_session";

const USUARIOS_DEMO = {
  admin: {
    _id: "demo-admin",
    nombre: "Admin de demostración",
    email: "demo-admin@example.test",
    rol: "admin",
    estado: "activo",
    esDemo: true,
  },
  cliente: {
    _id: "demo-cliente",
    nombre: "Cliente de demostración",
    email: "demo-cliente@example.test",
    rol: "cliente",
    estado: "activo",
    esDemo: true,
  },
};

export const AuthProvider = ({ children }) => {
  const [usuarioLogueado, setUsuarioLogueado] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const hidratarSesion = useCallback(async () => {
    try {
      const demoGuardado = sessionStorage.getItem(DEMO_SESSION_KEY);
      if (demoGuardado) {
        const usuarioDemo = JSON.parse(demoGuardado);
        if (usuarioDemo?.esDemo && ["admin", "cliente"].includes(usuarioDemo.rol)) {
          setUsuarioLogueado(usuarioDemo);
          return;
        }
        sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
      const res = await obtenerPerfilAPI();
      setUsuarioLogueado(res?.status === 200 ? await res.json() : null);
    } catch {
      setUsuarioLogueado(null);
    } finally {
      setCargandoSesion(false);
    }
  }, []);

  useEffect(() => {
    const inicio = setTimeout(hidratarSesion, 0);
    return () => clearTimeout(inicio);
  }, [hidratarSesion]);

  const login = useCallback(async (credenciales) => {
    const res = await loginUsuarioAPI(credenciales);
    const data = await res.json().catch(() => ({}));
    if (res.status === 200 && data.usuario) {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
      setUsuarioLogueado(data.usuario);
      return { ok: true, status: 200, usuario: data.usuario };
    }
    const detalleErrores = Array.isArray(data.errores)
      ? data.errores.map((e) => e.msg || e.mensaje).filter(Boolean).join(". ")
      : "";
    return {
      ok: false,
      status: res.status,
      mensaje: detalleErrores || data.mensaje || "Correo o contraseña incorrectos",
    };
  }, []);

  const loginDemo = useCallback((rol) => {
    const usuarioDemo = USUARIOS_DEMO[rol];
    if (!usuarioDemo) return { ok: false, mensaje: "Perfil demo no válido" };
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(usuarioDemo));
    setUsuarioLogueado(usuarioDemo);
    return { ok: true, status: 200, usuario: usuarioDemo };
  }, []);

  const logout = useCallback(async () => {
    try {
      if (usuarioLogueado?.esDemo) {
        sessionStorage.removeItem(DEMO_SESSION_KEY);
      } else {
        await logoutUsuarioAPI();
      }
    } finally {
      setUsuarioLogueado(null);
    }
  }, [usuarioLogueado]);

  return (
    <AuthContext.Provider
      value={{
        usuarioLogueado,
        setUsuarioLogueado,
        cargandoSesion,
        esAdmin: usuarioLogueado?.rol === "admin",
        estaAutenticado: Boolean(usuarioLogueado),
        login,
        loginDemo,
        logout,
        hidratarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
};
