# API REST de Gestión Académica con Seguridad Avanzada 🚀

Este proyecto consiste en el desarrollo de un servidor backend profesional construido sobre Node.js utilizando Express.js. Su propósito es gestionar la administración de estudiantes mediante operaciones CRUD avanzadas, integrando capas estrictas de autenticación, encriptación criptográfica y autorización basada en roles.

## 🛠️ Tecnologías e Infraestructura

- **Entorno de Ejecución:** Node.js (Versión LTS)
- **Framework de Servidor:** Express.js
- **Seguridad y Criptografía:** bcryptjs (Hasheo seguro de contraseñas)
- **Manejo de Sesiones:** jsonwebtoken (Autenticación basada en tokens JWT)
- **Formato de Intercambio:** JSON (JavaScript Object Notation)

## 🗄️ Estructura de Base de Datos
- El archivo `database/schema.sql` contiene la estructura inicial de tablas (`usuarios`, `mesas`, `reservaciones`) diseñada como base relacional para la persistencia del sistema.

## 🔑 Endpoints del Sistema

### 🔐 Autenticación y Cuentas (`/api/auth`)
- `POST /api/auth/register` - Registro público de nuevos usuarios (Clientes/Administradores) con contraseñas encriptadas.
- `POST /api/auth/login` - Inicio de sesión público. Valida credenciales con bcrypt y retorna un JWT firmado.

### 🎓 Gestión de Alumnos (`/api/estudiantes`)
- `GET /api/estudiantes` - Listar todos los registros académicos (Requiere Token válido).
- `GET /api/estudiantes/:id` - Buscar la ficha de un estudiante por su ID único (Requiere Token válido).
- `POST /api/estudiantes` - Registrar un nuevo alumno en la memoria del sistema (Acceso exclusivo: **Admin**).
- `PUT /api/estudiantes/:id` - Actualizar información de un alumno por ID (Acceso exclusivo: **Admin**).
- `DELETE /api/estudiantes/:id` - Remover un registro de estudiante (Acceso exclusivo: **Admin**).

## ⚙️ Instrucciones de Inicialización Local

1. Clonar este repositorio público en su máquina local.
2. Instalar las dependencias necesarias ejecutando en consola:
   ```bash
   npm install