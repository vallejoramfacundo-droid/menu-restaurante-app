import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ProtectorAdmin = () => {
  const { usuarioLogueado, esAdmin, cargandoSesion } = useAuth();
  if (cargandoSesion) return null;
  if (!usuarioLogueado) return <Navigate to="/login" replace />;
  if (!esAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
};

export default ProtectorAdmin;
