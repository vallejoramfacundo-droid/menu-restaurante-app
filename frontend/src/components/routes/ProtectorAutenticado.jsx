import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ProtectorAutenticado = ({ soloCliente = false }) => {
  const { usuarioLogueado, esAdmin, cargandoSesion } = useAuth();
  const location = useLocation();
  if (cargandoSesion) return null;
  if (!usuarioLogueado) return <Navigate to="/login" state={{ from: location }} replace />;
  if (soloCliente && esAdmin) return <Navigate to="/administrador" replace />;
  return <Outlet />;
};

export default ProtectorAutenticado;
