-- Creación de la base de datos para el Restaurante

-- 1. Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(50) DEFAULT 'Cliente' CHECK (rol IN ('Cliente', 'Admin'))
);

-- 2. Tabla de Mesas
CREATE TABLE IF NOT EXISTS mesas (
    id SERIAL PRIMARY KEY,
    numero INT UNIQUE NOT NULL,
    capacidad INT NOT NULL,
    disponible BOOLEAN DEFAULT TRUE,
    deleted_at TIMESTAMP DEFAULT NULL
);

-- 3. Tabla de Reservaciones
CREATE TABLE IF NOT EXISTS reservaciones (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    mesa_id INT REFERENCES mesas(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    comensales INT NOT NULL,
    estado VARCHAR(50) DEFAULT 'Confirmada' CHECK (estado IN ('Confirmada', 'Asistió', 'Cancelada'))
);

-- Datos de prueba (Seed obligatorio para la rúbrica)
INSERT INTO mesas (numero, capacidad, disponible) VALUES 
(1, 2, true),
(2, 4, true),
(3, 6, true)
ON CONFLICT (numero) DO NOTHING;