# Para compartir y disfrutar — Menú Restaurante App

Aplicación web full-stack (MERN) de **carta digital, gestión de pedidos y panel de administración** para el restaurante **Para compartir y disfrutar**.

## Enlaces en vivo (Producción)
- **Frontend (Vercel):** https://menu-restaurante-app-drab.vercel.app
- **Backend API (Render):** https://la-brasa-mesa-backend-l0nm.onrender.com
- **Health Check API:** https://la-brasa-mesa-backend-l0nm.onrender.com/api/health
- **Repositorio GitHub:** https://github.com/vallejoramfacundo-droid/menu-restaurante-app
- **Tablero Trello:** https://trello.com/b/DwsJf3jt/men%C3%BA-restaurante-proyecto-individual

---

## Arquitectura del Monorepo

```text
menu-restaurante-app/
├── backend/    # API REST con Node.js (ESM), Express 5 y Mongoose 9 (puerto 3001)
└── frontend/   # SPA con React 19, Vite 8, Tailwind CSS 4 y React Router 7 (puerto 5173)
```

### Backend (`backend/` — Puerto `3001`)
- **Stack:** Node.js (ESM), Express 5, Mongoose 9 (MongoDB Atlas / local), `bcryptjs`, `jsonwebtoken` (cookies `httpOnly`), `cookie-parser`, `cors`, `express-validator`, `multer` (memoria), `cloudinary`, `nodemailer` y `morgan`.
- **Modelos de datos:**
  - `Usuario`: `nombre`, `email` (único), `password` (hasheado), `rol` (`cliente` | `admin`), `estado` (`activo` | `inactivo`), `isVerified`, `verificationCode`, `verificationExpires`, `cantidadPedidos`.
  - `Categoria`: `nombre` (único, 2–60 caracteres), `estado` (`activa` | `inactiva`).
  - `Menu`: `nombre` (único), `precio` (`50..1.000.000`), `categoria`, `detalle`, `estado` (`disponible` | `no_disponible`), `imagen` (URL o Cloudinary), `ingredientes`, `etiquetas` (`Vegetariano`, `Vegano`, `Sin TACC`, `Picante`, `Recomendado del Chef`), `vecesPedido`.
  - `Pedido`: `usuario` (ref `Usuario`), `fecha`, `mesa` (`1..50` opcional), `menus` (snapshot de platos y precios), `costoTotal`, `estado` (`pendiente` | `realizado` | `cancelado`), `estadoPago`, `notas`.
- **Seed inicial (`npm run seed`):** carga 6 categorías, 14 platos iniciales sin duplicados y crea las cuentas opcionales definidas en `SEED_ADMIN_*` / `SEED_CLIENT_*`.

### Frontend (`frontend/` — Puerto `5173`)
- **Stack:** React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), React Router DOM 7, React Hook Form 7, Lucide React y SweetAlert2.
- **Funcionalidades principales:**
  - **Carta pública (`/`):** búsqueda con debounce (`350 ms`), filtros por categoría y etiquetas dietarias, toggle *Solo disponibles*, ordenamiento, paginación y armado de pedido en tiempo real.
  - **Pedidos (`/pedidos`):** revisión de selección (`PedidoContext`), selector de mesa, notas para cocina, confirmación real en MongoDB Atlas e historial con cancelación de pedidos pendientes.
  - **Autenticación y cuenta (`/login`, `/registro`, `/verificar`, `/cuenta`):** registro con checklist visual de contraseña fuerte, verificación por código de 6 dígitos con reenvío y cooldown, sesión persistente por cookie `httpOnly` y edición de perfil.
  - **Institucional (`/nosotros`, `/contacto`):** historia de Para compartir y disfrutar y formulario de contacto conectado al backend.
  - **Panel de Administración (`/administrador`, `/administrador/menus/crear`, `/administrador/menus/editar/:id`):** estadísticas en tiempo real, gestión completa de **Menús** (alta/edición con archivo a Cloudinary o URL, disponibilidad y baja), **Categorías** (alta, renombrado, estado y baja), **Pedidos** (filtros y cambio de estado) y restauración de la carta base.

---

## Rutas principales

### Frontend (`http://localhost:5173`)
| Ruta | Acceso | Descripción |
| :--- | :--- | :--- |
| `/` | Público | Carta digital con búsqueda, filtros, orden y paginación |
| `/pedidos` | Público / Cliente | Carrito de pedido, confirmación e historial personal |
| `/login` | Público | Inicio de sesión con redirección por rol |
| `/registro` | Público | Alta de nueva cuenta de cliente |
| `/verificar` | Público | Verificación de cuenta con código de 6 dígitos y reenvío |
| `/cuenta` | Autenticado | Perfil personal y cambio de nombre/contraseña |
| `/nosotros` | Público | Historia y pilares gastronómicos de Para compartir y disfrutar |
| `/contacto` | Público | Formulario de consultas y datos de atención |
| `/administrador` | Admin | Panel de administración (Estadísticas, Menús, Categorías y Pedidos) |
| `/administrador/menus/crear` | Admin | Alta de nuevo plato con subida de imagen |
| `/administrador/menus/editar/:id` | Admin | Edición de plato existente |

### API Backend (`http://localhost:3001/api`)
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Público | Estado de la API |
| `POST` | `/api/usuarios/registro` | Público | Registro de usuario + código de verificación |
| `POST` | `/api/usuarios/verificar` | Público | Verificación de cuenta por código |
| `POST` | `/api/usuarios/nuevo-codigo` | Público | Reenvío de código de verificación |
| `POST` | `/api/usuarios/login` | Público | Login y emisión de cookie JWT `httpOnly` |
| `POST` | `/api/usuarios/logout` | Autenticado | Cierre de sesión |
| `GET` / `PUT` | `/api/usuarios/perfil` | Autenticado | Consulta y actualización del perfil propio |
| `POST` | `/api/usuarios/contacto` | Público | Envío de consulta web |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/usuarios` | Admin | ABM y estado de usuarios |
| `GET` | `/api/categorias` | Público | Categorías activas (soporta `?todas=true` y `?estado=`) |
| `POST` / `PUT` / `PATCH` / `DELETE` | `/api/categorias/:id` | Admin | CRUD y cambio de estado (`/:id/estado`) de categorías |
| `GET` | `/api/menus` | Público | Listado con filtros, orden y paginación (`pagina`, `limite`) |
| `GET` | `/api/menus/:id` | Público | Detalle de un plato por ID |
| `POST` / `PUT` / `PATCH` / `DELETE` | `/api/menus/:id` | Admin | CRUD (JSON o `FormData` con Cloudinary), `/:id/estado` y `/restaurar-carta` |
| `POST` | `/api/pedidos` | Cliente | Crear pedido validando precios y stock en servidor |
| `GET` | `/api/pedidos/mios` | Autenticado | Historial de pedidos del usuario actual |
| `GET` | `/api/pedidos` | Admin | Todos los pedidos (soporta `?estado=`) |
| `GET` | `/api/pedidos/:id` | Dueño / Admin | Detalle de pedido por ID |
| `PATCH` | `/api/pedidos/:id/estado` | Admin | Cambiar estado (`pendiente`, `realizado`, `cancelado`) |
| `PATCH` | `/api/pedidos/:id/cancelar` | Dueño / Admin | Cancelar un pedido en estado `pendiente` |

---

## Instalación y ejecución local

### 1. Instalar dependencias
```powershell
npm --prefix backend install
npm --prefix frontend install
```
*(En Windows con proxy o certificados corporativos/antivirus, anteponer `$env:NODE_OPTIONS='--use-system-ca'` si `npm` reporta error TLS.)*

### 2. Configurar variables de entorno
Copiá los ejemplos (los archivos `.env` están ignorados por Git):
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```
Variables mínimas requeridas en `backend/.env`:
```env
PORT=3001
MONGO_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/menu_restaurante?retryWrites=true&w=majority
JWT_SECRET=<clave_secreta_larga>
NODE_ENV=desarrollo
CORS_ORIGINS=http://localhost:5173
CLIENT_URL=http://localhost:5173
RESTAURANT_EMAIL=contacto@paracompartirydisfrutar.com
```
Opcionales: `SEED_ADMIN_*`, `SEED_CLIENT_*`, `CLOUDINARY_*` y `SMTP_*`.  
*(Si no configurás `SMTP_*` en desarrollo, el backend imprime el código de verificación de 6 dígitos en la consola local.)*

### 3. Cargar datos iniciales (Seed)
```powershell
npm --prefix backend run seed
```

### 4. Levantar Backend y Frontend en desarrollo
```powershell
# Terminal 1 — API en http://localhost:3001
npm --prefix backend run dev

# Terminal 2 — SPA en http://localhost:5173
npm --prefix frontend run dev
```

*(Los scripts de `backend/package.json` incluyen `--use-system-ca` para validar TLS contra el almacén de certificados del sistema al conectar con MongoDB Atlas en Windows.)*

### 5. Scripts de calidad (Frontend)
```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
```

---

## Despliegue en producción (Render + Vercel)

### Paso 1 — Desplegar el Backend en Render
1. Entrá a [Render](https://render.com) → **New + → Web Service** y conectá tu repositorio `vallejoramfacundo-droid/menu-restaurante-app`.
2. Configurá el servicio:
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Cargá estas **Environment Variables** en Render:
   | Variable | Valor recomendado |
   | :--- | :--- |
   | `NODE_ENV` | `production` *(activa cookies `secure: true` y `sameSite: "none"`)* |
   | `MONGO_URI` | Tu connection string de MongoDB Atlas (`mongodb+srv://.../menu_restaurante?retryWrites=true&w=majority`) |
   | `JWT_SECRET` | Clave secreta larga y aleatoria (32+ caracteres) |
   | `CORS_ORIGINS` | URL de tu frontend en Vercel (ej. `https://menu-restaurante-app.vercel.app`) — sin errores aunque incluya `/` final |
   | `CLIENT_URL` | Misma URL de Vercel (`https://menu-restaurante-app.vercel.app`) |
   | `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | *(Opcional)* Para subida de archivos de platos a Cloudinary |
   | `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `RESTAURANT_EMAIL` | *(Opcional)* Para envío real de correos de verificación y contacto |
4. En **MongoDB Atlas → Network Access**, permití el acceso desde Render (`0.0.0.0/0` o las IPs salientes de Render).
5. Al finalizar el deploy, verificá que responda `200 OK`:
   ```text
   https://<tu-backend>.onrender.com/api/health
   ```

### Paso 2 — Desplegar el Frontend en Vercel
1. Entrá a [Vercel](https://vercel.com) → **Add New… → Project** e importá `vallejoramfacundo-droid/menu-restaurante-app`.
2. Configurá el proyecto:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - *(El archivo `frontend/vercel.json` ya está incluido para redirigir todas las rutas SPA a `/index.html` y evitar errores 404 al recargar `/administrador`, `/pedidos`, `/login`, etc.)*
3. Agregá la variable de entorno en Vercel:
   | Variable | Valor |
   | :--- | :--- |
   | `VITE_API_URL` | `https://<tu-backend>.onrender.com/api` |
4. Hacé clic en **Deploy**.

### Paso 3 — Conectar CORS y cookies cross-site entre Vercel y Render
1. Copiá la URL final que generó Vercel (por ejemplo `https://menu-restaurante-app-drab.vercel.app`).
2. Volvé a Render → **Environment**, actualizá `CORS_ORIGINS` y `CLIENT_URL` con esa URL exacta y guardá los cambios (Render redeploya automáticamente).
3. El backend ya incluye `app.set("trust proxy", 1)` y cookies `httpOnly` con `secure: true` y `sameSite: "none"` cuando `NODE_ENV=production` (o `produccion`), por lo que el login y `/administrador` funcionan correctamente entre dominios distintos (`vercel.app` ↔ `onrender.com`).

