import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import ScrollToTop from "./components/common/ScrollToTop";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import ProtectorAdmin from "./components/routes/ProtectorAdmin";
import ProtectorAutenticado from "./components/routes/ProtectorAutenticado";
import Login from "./components/pages/Login";
import Registro from "./components/pages/Registro";
import Verificar from "./components/pages/Verificar";
import Home from "./components/pages/Home";
import Portada from "./components/pages/Portada";
import Reservas from "./components/pages/Reservas";
import Pedidos from "./components/pages/Pedidos";
import Cuenta from "./components/pages/Cuenta";
import Nosotros from "./components/pages/Nosotros";
import Contacto from "./components/pages/Contacto";
import Error404 from "./components/pages/Error404";
import PanelAdmin from "./components/pages/admin/PanelAdmin";
import FormularioMenu from "./components/pages/admin/FormularioMenu";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PedidoProvider } from "./context/PedidoContext";

const Proximamente = ({ titulo }) => (
  <section className="mx-auto max-w-lg px-4 py-24 text-center">
    <h1 className="font-display text-3xl font-bold text-cream">{titulo}</h1>
    <p className="mt-3 text-muted">Próximamente</p>
  </section>
);

const Rutas = () => {
  const { cargandoSesion } = useAuth();
  if (cargandoSesion)
    return (
      <div role="status" aria-label="Verificando sesión" className="flex min-h-screen items-center justify-center text-gold">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Portada />} />
          <Route path="/carta" element={<Home />} />
          <Route path="/reservas" element={<Reservas />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/verificar" element={<Verificar />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/pedido" element={<Navigate to="/pedidos" replace />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/404" element={<Error404 />} />
          <Route element={<ProtectorAutenticado />}>
            <Route path="/cuenta" element={<Cuenta />} />
          </Route>
          <Route element={<ProtectorAutenticado soloCliente />}>
            <Route path="/pago/:id" element={<Proximamente titulo="Pago del pedido" />} />
            <Route path="/pago/resultado/:estado" element={<Proximamente titulo="Resultado del pago" />} />
          </Route>
          <Route path="/administrador" element={<ProtectorAdmin />}>
            <Route index element={<PanelAdmin />} />
            <Route path="menus/crear" element={<FormularioMenu />} />
            <Route path="menus/editar/:id" element={<FormularioMenu />} />
          </Route>
          <Route path="/admin" element={<Navigate to="/administrador" replace />} />
          <Route path="*" element={<Error404 />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

const App = () => (
  <BrowserRouter>
    <ScrollToTop />
    <AuthProvider>
      <PedidoProvider>
        <Rutas />
      </PedidoProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
