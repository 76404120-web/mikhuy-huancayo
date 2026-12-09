CREATE DATABASE IF NOT EXISTS mikhuy_huancayo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mikhuy_huancayo;

-- 1. Tabla de Usuarios (Autenticación y Roles)
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    rol ENUM('DONANTE', 'COMEDOR', 'ADMIN') NOT NULL DEFAULT 'COMEDOR',
    estado ENUM('PENDIENTE', 'ACTIVO', 'SUSPENDIDO') NOT NULL DEFAULT 'PENDIENTE',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Perfil de Comercios Donantes (Panaderías, Bodegas, Minimarkets en Huancayo)
CREATE TABLE comercios (
    id_comercio INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    razon_social VARCHAR(150) NOT NULL,
    ruc VARCHAR(11) NOT NULL UNIQUE,
    rubro ENUM('PANADERIA', 'MINIMARKET', 'ABARROTES', 'RESTAURANTE', 'OTRO') NOT NULL,
    distrito ENUM('HUANCAYO', 'EL_TAMBO', 'CHILCA', 'PILCOMAYO', 'HUANCAN') NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    horario_atencion VARCHAR(100),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Perfil de Organizaciones Receptoras (Comedores Populares / Ollas Comunes)
CREATE TABLE organizaciones (
    id_organizacion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL UNIQUE,
    nombre_organizacion VARCHAR(150) NOT NULL,
    tipo ENUM('COMEDOR_POPULAR', 'OLLA_COMUN', 'ALBERGUE') NOT NULL,
    distrito ENUM('HUANCAYO', 'EL_TAMBO', 'CHILCA', 'PILCOMAYO', 'HUANCAN') NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    beneficiarios_aprox INT NOT NULL DEFAULT 30,
    validado_por_admin BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Lotes de Alimentos Próximos a Vencer (CRUD Principal)
CREATE TABLE lotes_alimentos (
    id_lote INT AUTO_INCREMENT PRIMARY KEY,
    id_comercio INT NOT NULL,
    titulo VARCHAR(120) NOT NULL,
    descripcion TEXT,
    categoria ENUM('PANIFICACION', 'LACTEOS', 'ABARROTES', 'FRUTAS_VERDURAS', 'PREPARADOS') NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    unidad_medida ENUM('KG', 'UNIDADES', 'LITROS', 'CAJAS', 'BOLSAS') NOT NULL,
    peso_estimado_kg DECIMAL(10,2) NOT NULL COMMENT 'Para métricas de impacto social',
    fecha_vencimiento DATE NOT NULL,
    ventana_recojo VARCHAR(100) NOT NULL COMMENT 'Ej: Hoy 18:00 - 20:30',
    estado ENUM('DISPONIBLE', 'RESERVADO', 'ENTREGADO', 'EXPIRADO', 'CANCELADO') NOT NULL DEFAULT 'DISPONIBLE',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_comercio) REFERENCES comercios(id_comercio) ON DELETE CASCADE,
    INDEX idx_lotes_estado_vencimiento (estado, fecha_vencimiento)
) ENGINE=InnoDB;

-- 5. Reservas y Trazabilidad de Entregas
CREATE TABLE reservas_donaciones (
    id_reserva INT AUTO_INCREMENT PRIMARY KEY,
    id_lote INT NOT NULL UNIQUE,
    id_organizacion INT NOT NULL,
    codigo_recojo VARCHAR(12) NOT NULL UNIQUE,
    estado_reserva ENUM('PENDIENTE_RECOJO', 'COMPLETADA', 'CANCELADA') NOT NULL DEFAULT 'PENDIENTE_RECOJO',
    observaciones VARCHAR(255),
    fecha_reserva TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega TIMESTAMP NULL,
    FOREIGN KEY (id_lote) REFERENCES lotes_alimentos(id_lote) ON DELETE CASCADE,
    FOREIGN KEY (id_organizacion) REFERENCES organizaciones(id_organizacion) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==========================================================
-- DATOS DE PRUEBA (SEEDERS REALISTAS EN HUANCAYO)
-- ==========================================================
INSERT INTO usuarios (nombre_completo, email, password_hash, telefono, rol, estado) VALUES
('Admin Mikhuy', 'admin@mikhuy.pe', '$2b$10$hashedpasswordadmin123', '964000111', 'ADMIN', 'ACTIVO'),
('Carlos Mendoza', 'panaderia.mantaro@gmail.com', '$2b$10$hashedpassworddonante1', '964111222', 'DONANTE', 'ACTIVO'),
('Rosa Quispe', 'comedor.chilca@gmail.com', '$2b$10$hashedpasswordcomedor1', '964333444', 'COMEDOR', 'ACTIVO');

INSERT INTO comercios (id_usuario, razon_social, ruc, rubro, distrito, direccion, horario_atencion) VALUES
(2, 'Panadería y Pastelería El Mantaro S.A.C.', '20601234561', 'PANADERIA', 'HUANCAYO', 'Jr. Cajamarca 345 - Cercado de Huancayo', '06:00 - 21:00');

INSERT INTO organizaciones (id_usuario, nombre_organizacion, tipo, distrito, direccion, beneficiarios_aprox, validado_por_admin) VALUES
(3, 'Comedor Popular Virgen de Cocharcas', 'COMEDOR_POPULAR', 'CHILCA', 'Av. 9 de Diciembre 820 - Chilca', 65, TRUE);

INSERT INTO lotes_alimentos (id_comercio, titulo, descripcion, categoria, cantidad, unidad_medida, peso_estimado_kg, fecha_vencimiento, ventana_recojo, estado) VALUES
(1, 'Pan francés y chapla del día (Excedente)', 'Pan horneado en la mañana en perfecto estado de consumo', 'PANIFICACION', 120.00, 'UNIDADES', 6.50, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Hoy de 19:30 a 20:45', 'DISPONIBLE'),
(1, 'Leche evaporada entera (Pack x 24)', 'Latas sin abolladuras, vencimiento en 4 días', 'LACTEOS', 24.00, 'UNIDADES', 9.60, DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'Mañana de 09:00 a 12:00', 'DISPONIBLE');