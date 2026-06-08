# Primer API REST con Express.js 🚀

Este proyecto consiste en el desarrollo de un servidor backend inicial construido sobre el entorno de Node.js utilizando el framework Express.js. Su propósito es gestionar la administración académica de estudiantes mediante operaciones CRUD manipulando estructuras de datos en memoria (arrays de objetos JavaScript).

## 🛠️ Tecnologías e Infraestructura
- **Entorno de Ejecución:** Node.js (Versión LTS)
- **Administrador de Dependencias:** npm
- **Framework de Servidor:** Express.js
- **Formato de Intercambio:** JSON (JavaScript Object Notation)

## 📋 Tabla de Endpoints Disponibles

El API procesa peticiones HTTP orientadas a las siguientes rutas semánticas:

| Método HTTP | Endpoint | Descripción | Código de Estado Esperado |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/estudiantes` | Retorna el listado completo de todos los alumnos registrados. | `200 OK` |
| **GET** | `/api/estudiantes/:id` | Busca y retorna un alumno específico filtrado por su ID único. | `200 OK` / `404 Not Found` |
| **POST** | `/api/estudiantes` | Inserta un nuevo registro de alumno validando la estructura del esquema. | `201 Created` / `400 Bad Request` |
| **PUT** | `/api/estudiantes/:id` | Modifica de forma parcial o total los datos de un alumno por su ID. | `200 OK` / `404 Not Found` |
| **DELETE** | `/api/estudiantes/:id` | Remueve permanentemente de la memoria al estudiante según su ID. | `200 OK` / `404 Not Found` |

## ⚙️ Instrucciones de Inicialización Local
1. Clonar este repositorio público en su máquina local.
2. Instalar el árbol de dependencias necesarias ejecutando en consola:
   ```bash
   npm install