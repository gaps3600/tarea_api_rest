// 1. Importar el framework Express
const express = require('express');
const app = express();
const PORT = 3000;

// Middleware obligatorio para procesar datos en formato JSON (peticiones POST y PUT)
app.use(express.json());

// 2. Array de estudiantes adaptado EXACTAMENTE al modelo de la rúbrica (en memoria)
let students = [
    {
        id: 1,
        firstName: "Juan",
        lastName: "Pérez",
        age: 20,
        email: "juan.perez@email.com",
        phone: "+503 7000 0000",
        address: {
            country: "El Salvador",
            city: "San Salvador"
        },
        isActive: true,
        courses: ["Matemáticas", "Programación", "Base de Datos"]
    },
    {
        id: 2,
        firstName: "Gustavo",
        lastName: "Palacios",
        age: 25,
        email: "gustavo.p@email.com",
        phone: "+503 7111 2222",
        address: {
            country: "El Salvador",
            city: "Santa Tecla"
        },
        isActive: true,
        courses: ["Backend Node.js", "Express.js"]
    }
];

// ============================================================================
// ENDPOINTS DEL API REST (CRUD)
// ============================================================================

// [GET] 01. Obtener TODOS los estudiantes
app.get('/api/estudiantes', (req, res) => {
    res.status(200).json(students);
});

// [GET] 02. Obtener un estudiante específico por su ID
app.get('/api/estudiantes/:id', (req, res) => {
    const idBuscar = parseInt(req.params.id);
    const student = students.find(s => s.id === idBuscar);

    if (!student) {
        return res.status(404).json({ mensaje: 'Estudiante no encontrado' });
    }
    res.status(200).json(student);
});

// [POST] 03. Agregar un nuevo estudiante
app.post('/api/estudiantes', (req, res) => {
    const { firstName, lastName, age, email, phone, address, isActive, courses } = req.body;

    // Validación de campos requeridos
    if (!firstName || !lastName || !age || !email || !address || !courses) {
        return res.status(400).json({ 
            mensaje: 'Faltan campos obligatorios. Revisar firstName, lastName, age, email, address y courses.' 
        });
    }

    // Generar un ID incremental basado en el último elemento
    const nuevoId = students.length > 0 ? students[students.length - 1].id + 1 : 1;

    const nuevoEstudiante = {
        id: nuevoId,
        firstName,
        lastName,
        age: parseInt(age),
        email,
        phone: phone || "",
        address: {
            country: address.country || "El Salvador",
            city: address.city || ""
        },
        isActive: isActive !== undefined ? isActive : true,
        courses: Array.isArray(courses) ? courses : [courses]
    };

    students.push(nuevoEstudiante);
    res.status(201).json({ mensaje: 'Estudiante registrado con éxito', estudiante: nuevoEstudiante });
});

// [PUT] 04. Actualizar un estudiante existente por su ID
app.put('/api/estudiantes/:id', (req, res) => {
    const idActualizar = parseInt(req.params.id);
    const student = students.find(s => s.id === idActualizar);

    if (!student) {
        return res.status(404).json({ mensaje: 'Estudiante no encontrado para actualizar' });
    }

    const { firstName, lastName, age, email, phone, address, isActive, courses } = req.body;

    // Actualizar propiedades si vienen en la petición
    if (firstName) student.firstName = firstName;
    if (lastName) student.lastName = lastName;
    if (age) student.age = parseInt(age);
    if (email) student.email = email;
    if (phone) student.phone = phone;
    if (isActive !== undefined) student.isActive = isActive;
    if (courses) student.courses = Array.isArray(courses) ? courses : [courses];

    // Actualizar el objeto anidado (address)
    if (address) {
        student.address = {
            country: address.country || student.address.country,
            city: address.city || student.address.city
        };
    }

    res.status(200).json({ mensaje: 'Estudiante actualizado con éxito', estudiante: student });
});

// [DELETE] 05. Eliminar un estudiante por su ID
app.delete('/api/estudiantes/:id', (req, res) => {
    const idEliminar = parseInt(req.params.id);
    const index = students.findIndex(s => s.id === idEliminar);

    if (index === -1) {
        return res.status(404).json({ mensaje: 'Estudiante no encontrado para eliminar' });
    }

    const eliminado = students.splice(index, 1);
    res.status(200).json({ mensaje: 'Estudiante eliminado con éxito', estudiante: eliminado[0] });
});

// 3. Encender el servidor
app.listen(PORT, () => {
    console.log(`Servidor Express corriendo exitosamente en http://localhost:${PORT}`);
});