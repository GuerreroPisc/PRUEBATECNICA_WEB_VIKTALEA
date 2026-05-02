# VIKTALEA — Prueba Técnica Web

Aplicación web React que consume la API REST **ApiVIKTALEA** (ASP.NET Core 8). Incluye autenticación JWT, mantenedores de categorías y productos, y gestión de órdenes.

---

## Requisitos previos

| Herramienta | Versión mínima |
|---|---|
| Node.js | 16.x |
| npm | 8.x |
| SQL Server | Express o superior |
| .NET SDK | 8.0 |

---

## 1. Configurar la base de datos

1. Abre **SQL Server Management Studio (SSMS)**.
2. Conéctate a tu instancia de SQL Server.
3. Descomprimir ,Abrir y ejecutar el los script en el zipeado:
   ```
   BD_VIKTALEA.zip
   ```
   Esto crea la base de datos `BD_VIKTALEA` con todas las tablas y datos de prueba.

---

## 2. Levantar la API (backend)

### 2.1 Verificar la cadena de conexión

Abre `PRUEBATECNICA_API_VIKTALEA/ApiVIKTALEA/ApiVIKTALEA/appsettings.json` y ajusta el servidor si tu instancia de SQL Server tiene un nombre distinto:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=TU_SERVIDOR\\SQLEXPRESS;Database=BD_VIKTALEA;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

### 2.2 Ejecutar

```bash
cd PRUEBATECNICA_API_VIKTALEA/ApiVIKTALEA/ApiVIKTALEA
dotnet run
```

La API quedará disponible en:
- HTTPS: `https://localhost:7238`
- HTTP:  `http://localhost:5123`
- Swagger UI: `https://localhost:7238/swagger`

> Deja esta terminal abierta mientras usas la web.

---

## 3. Levantar la web (frontend)

Abre una **nueva terminal** en la carpeta de este proyecto:

```bash
cd PRUEBATECNICA_WEB_VIKTALEA

# Instalar dependencias (solo la primera vez)
npm install

# Iniciar el servidor de desarrollo
npm run dev
```

Abre el navegador en: **http://localhost:3000**

> El servidor de Vite actúa como proxy hacia la API, por lo que no hay problemas de CORS ni de certificado HTTPS.

---

## 4. Credenciales de prueba

| Campo | Valor |
|---|---|
| Usuario | `76289810` |
| Contraseña | `123456` |
| Rol | Administrador |
|---|---|
| Usuario | `12345678` |
| Contraseña | `123456` |
| Rol | Operador |

---

## 5. Funcionalidades por módulo

### Órdenes
- Listar órdenes con filtros por estado y rango de fechas
- Ver detalle completo de una orden (productos, cantidades, subtotales)
- Crear nueva orden: buscar productos activos, agregar ítems y ajustar cantidades

### Productos
- Listar con filtros por nombre, categoría y estado, con paginación
- Crear y editar producto (nombre, descripción, precio, stock, categoría)
- Desactivar producto *(solo Administrador)*

### Categorías
- Listar todas las categorías
- Crear y editar categoría
- Desactivar categoría *(solo Administrador — no aplica si tiene productos activos)*

### Roles
| Acción | Administrador | Operador |
|---|:---:|:---:|
| Ver categorías / productos / órdenes | ✓ | ✓ |
| Crear / editar categorías y productos | ✓ | ✗ |
| Desactivar categorías y productos | ✓ | ✗ |
| Crear órdenes | ✓ | ✓ |

---

## 6. Estructura del proyecto

```
PRUEBATECNICA_WEB_VIKTALEA/
├── src/
│   ├── api/               # Funciones de llamada a la API (axios)
│   ├── components/        # Componentes reutilizables (Modal, Pagination, Badge, Layout)
│   ├── context/           # AuthContext — manejo de sesión y JWT
│   └── pages/             # Vistas: Login, Categorías, Productos, Órdenes, Detalle orden
├── vite.config.js         # Proxy hacia la API configurado aquí
└── package.json
```

---

## 7. Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con hot-reload en puerto 3000 |
| `npm run build` | Genera el build de producción en `/dist` |
| `npm run preview` | Previsualiza el build de producción localmente |

---

## 8. Solución de problemas comunes

**"No se puede conectar con el servidor"**
Verifica que la API esté corriendo en `https://localhost:7238` antes de abrir la web.

**Error de conexión a SQL Server**
Asegúrate de que el servicio de SQL Server esté iniciado y que el nombre del servidor en `appsettings.json` coincida con el tuyo.

**Puerto 3000 ocupado**
Edita `vite.config.js` y cambia `port: 3000` por el puerto que prefieras.

**Puerto de la API distinto**
Si tu API corre en un puerto diferente, actualiza el `target` del proxy en `vite.config.js`:
```js
proxy: {
  '/api': {
    target: 'https://localhost:TU_PUERTO',
    ...
  }
}
```
