CREATE DATABASE IF NOT EXISTS control_almacen_web;
USE control_almacen_web;

CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  usuario VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(30) NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE productos (
  id_producto INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(40) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  categoria VARCHAR(80) NOT NULL,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  cantidad_actual INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 0,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE movimientos (
  id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
  fecha_hora DATETIME NOT NULL,
  tipo ENUM('entrada', 'salida') NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  usuario_id INT NOT NULL,
  nota VARCHAR(255),
  CONSTRAINT fk_mov_producto FOREIGN KEY (producto_id) REFERENCES productos(id_producto),
  CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id_usuario)
);

INSERT INTO usuarios (nombre, usuario, password_hash, rol, activo) VALUES
('Administrador general', 'admin', 'admin123', 'administrador', TRUE),
('Usuario almacenista', 'almacenista', 'almacen123', 'almacenista', TRUE);

INSERT INTO productos (codigo, nombre, categoria, precio, cantidad_actual, stock_minimo, activo) VALUES
('PRD-001', 'Teclado USB', 'Perifericos', 250.00, 32, 10, TRUE),
('PRD-002', 'Mouse optico', 'Perifericos', 180.00, 18, 8, TRUE),
('PRD-003', 'Monitor 24', 'Pantallas', 2500.00, 7, 3, TRUE),
('PRD-004', 'Cable HDMI', 'Accesorios', 120.00, 45, 10, TRUE);
