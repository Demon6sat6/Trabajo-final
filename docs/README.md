# Botica Nova Salud - Sistema de Inventario

Sistema de gestión de inventario para farmacias con Node.js, Express y MySQL.

## Requisitos

- Node.js (v14 o superior)
- MySQL (v5.7 o superior)
- npm o yarn

## Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar base de datos MySQL:**
   - Crear una base de datos llamada `botica_db`:
     ```sql
     CREATE DATABASE botica_db;
     ```
   - Actualizar credenciales en el archivo `.env`:
     ```
     PORT=3000
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=tu_contraseña
     DB_NAME=botica_db
     ```

3. **Iniciar el servidor:**
   ```bash
   npm start
   ```

4. **Abrir la aplicación:**
   - Navegar a `http://localhost:3000` en el navegador

## Endpoints API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/productos` | Obtiene todos los productos |
| POST | `/api/productos` | Crea un nuevo producto |
| PUT | `/api/productos/:id/stock` | Registra una venta (descuenta stock) |

## Estructura del Proyecto

```
entregable back/
├── frontend/              # Interfaz de usuario
│   ├── index.html        # Página principal
│   ├── style.css         # Estilos CSS
│   └── app.js           # Lógica frontend
├── backend/              # Servidor y API
│   ├── server.js        # Servidor Express
│   └── config/
│       └── db.js        # Conexión MySQL
├── docs/                # Documentación
│   └── README.md
├── .env                # Variables de entorno
└── package.json        # Dependencias del proyecto
```

## Características

- CRUD completo de productos
- Registro de ventas con validación de stock
- Alertas de bajo stock
- Persistencia en MySQL
- Interfaz responsiva
- Validaciones de datos
- Notificaciones visuales
- Navegación con tecla Enter