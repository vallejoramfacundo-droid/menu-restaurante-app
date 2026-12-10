import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import InicioMenu from "./pages/InicioMenu";
import LoginAdmin from "./pages/LoginAdmin";
import PanelAdmin from "./pages/admin/PanelAdmin";
import FormularioMenu from "./pages/admin/FormularioMenu";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<InicioMenu />} />
          <Route path="/admin" element={<PanelAdmin />} />
          <Route path="/admin/login" element={<LoginAdmin />} />
          <Route path="/admin/menus" element={<PanelAdmin />} />
          <Route path="/admin/menus/crear" element={<FormularioMenu />} />
          <Route path="/admin/menus/editar/:id" element={<FormularioMenu />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
