# Sistema Web de Control de Almacen

Proyecto web academico en HTML, CSS y JavaScript para administrar un inventario basico.

## Archivos principales

- `login.html`: acceso al sistema.
- `dashboard.html`: resumen general del inventario.
- `productos.html`: alta, edicion y consulta de productos.
- `movimientos.html`: registro de entradas y salidas.
- `reportes.html`: vista ejecutiva y exportacion CSV.
- `css/styles.css`: estilos del proyecto.
- `js/app.js`: logica del sistema y persistencia en `localStorage`.
- `database/database.sql`: modelo base para una version con base de datos relacional.

## Como usarlo

1. Abre `login.html` en tu navegador.
2. Inicia sesion con:
   - Usuario: `admin`
   - Contrasena: `admin123`
   - Usuario alterno: `almacenista`
   - Contrasena alterna: `almacen123`
3. Navega por los modulos del sistema.

## Nota

Esta version funciona del lado del cliente y guarda la informacion del prototipo en `localStorage`. El inicio de sesion valida contra un catalogo de usuarios sembrado en el propio sistema. Si quieres subirlo a un hosting estatico, puedes publicar la carpeta completa tal como esta.
