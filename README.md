# Menú Restaurante App

Aplicación web full-stack de **carta digital y panel de administración** para un restaurante, desarrollada de forma individual asumiendo los roles de **Scrum Master**, **Tech Leader** y **Desarrollador**.

---

## Arquitectura del MVP

El proyecto está organizado como un monorepo con dos aplicaciones independientes:

```text
menu-restaurante-app/
├── backend/    # API REST con Node.js, Express y Mongoose (puerto 4000)
└── frontend/   # SPA con React, Vite, React Hook Form y Tailwind CSS (puerto 5173)
```

### Backend (`backend/` — Puerto `4000`)
- **Stack:** Node.js (ESM), Express, Mongoose, CORS y `dotenv`.
- **Modelos de datos:**
  - `Categoria`: `nombre` (único y requerido), `descripcion`, `orden`, `activa` y `timestamps`.
  - `Menu`: `nombre`, `descripcion`, `precio` (`min: 0`), `imagen` (URL), `categoria` (referencia `ObjectId` a `Categoria`), `disponible`, `destacado` y `timestamps`.
- **Base de datos y respaldo automático en desarrollo:**
  - Intenta conectarse a la URI definida en `MONGO_URI` (MongoDB local o MongoDB Atlas) con un timeout de selección rápido (`3 s`).
  - Si `MONGO_URI` local (`127.0.0.1:27017`) no está disponible en desarrollo —o si se define `USE_MEMORY_DB=true`—, inicia automáticamente una instancia temporal en memoria con **`mongodb-memory-server`** (devDependency) y ejecuta el **seed inicial** (5 categorías y 13 platos de ejemplo) para poder probar toda la aplicación sin instalar MongoDB localmente.
  - En producción (`NODE_ENV=production`), exige una conexión válida a `MONGO_URI`.

### Frontend (`frontend/` — Puerto `5173`)
- **Stack:** React 18, Vite 5, React Router DOM 6, React Hook Form 7 y Tailwind CSS 3 (PostCSS + Autoprefixer).
- **Cliente API:** centralizado en `frontend/src/services/api.js`, apuntando por defecto a `http://localhost:4000/api` (configurable con `VITE_API_URL`).
- **Funcionalidades:**
  - **Carta pública:** buscador en tiempo real por nombre o descripción, pestañas de filtro por categoría activa, tarjetas responsivas con fallback elegante de imagen, precios formateados en ARS, etiquetas de *Destacado* y *No disponible*, y estados de carga, error y lista vacía.
  - **Panel de administración:** pestañas separadas para **Platos** y **Categorías**, formularios con validación (`react-hook-form`), vista previa en vivo de imágenes, toggles rápidos de disponibilidad/destacado/activo y eliminación con confirmación.

---

## Rutas principales

### Frontend (`http://localhost:5173`)
| Ruta | Descripción |
| :--- | :--- |
| `/` | Carta pública del restaurante con buscador y filtros por categoría |
| `/admin` | Panel de administración (CRUD de Platos y Categorías) |
| `/admin/menus/crear` | Formulario directo de creación de plato |
| `/admin/menus/editar/:id` | Formulario directo de edición de plato |

### API Backend (`http://localhost:4000`)
| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Estado de la API y modo de base de datos (`mongodb` o `memoria`) |
| `GET` | `/api/categorias` | Listar categorías ordenadas por `orden` y `nombre` (soporta `?activa=true\|false`) |
| `GET` | `/api/categorias/:id` | Obtener una categoría por ID |
| `POST` | `/api/categorias` | Crear categoría (`nombre` único) |
| `PUT` | `/api/categorias/:id` | Actualizar categoría |
| `DELETE` | `/api/categorias/:id` | Eliminar categoría (devuelve `409` si tiene platos asociados) |
| `GET` | `/api/menu` | Listar platos con `categoria` poblada (`nombre`, `orden`). Soporta `?categoria=<ObjectId>&disponible=true\|false&destacado=true\|false` |
| `GET` | `/api/menu/:id` | Obtener un plato por ID |
| `POST` | `/api/menu` | Crear plato validando que la categoría exista |
| `PUT` | `/api/menu/:id` | Actualizar plato |
| `DELETE` | `/api/menu/:id` | Eliminar plato |

---

## Configuración de entorno

1. Copiá el archivo de ejemplo en `backend/`:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Variables disponibles en `backend/.env` (archivo ignorado por Git):
   ```env
   PORT=4000
   MONGO_URI=mongodb://127.0.0.1:27017/menu_restaurante
   # Opcional: forzar base en memoria en desarrollo
   # USE_MEMORY_DB=true
   ```
   - Para usar **MongoDB Atlas**, reemplazá `MONGO_URI` por tu connection string `mongodb+srv://...`.
   - En `frontend/`, opcionalmente podés definir `VITE_API_URL` en `frontend/.env` si el backend corre en otra URL.

---

## Instalación y ejecución

### 1. Instalar dependencias
```powershell
cd backend
npm install

cd ..\frontend
npm install
```

### 2. Cargar datos iniciales (Seed)
Si usás una instancia persistente de MongoDB (local o Atlas), podés cargar las 5 categorías y 13 platos de ejemplo con:
```powershell
cd backend
npm run seed
```
*(Opcional: `node src/seed.js --reset` limpia las colecciones antes de sembrar. Si el backend arranca en modo memoria con `mongodb-memory-server`, este seed se ejecuta automáticamente.)*

### 3. Levantar el backend (puerto `4000`)
```powershell
cd backend
npm run dev
```
> En Windows con certificados corporativos o antivirus que intercepten TLS, la primera descarga del binario de `mongodb-memory-server` puede requerir:
> ```powershell
> $env:NODE_OPTIONS="--use-system-ca"; npm run dev
> ```

### 4. Levantar el frontend (puerto `5173`)
En otra terminal:
```powershell
cd frontend
npm run dev
```

Abrí en tu navegador:
- **Carta pública:** `http://localhost:5173/`
- **Panel de administración:** `http://localhost:5173/admin`

### 5. Build de producción del frontend
```powershell
cd frontend
npm run build
```
