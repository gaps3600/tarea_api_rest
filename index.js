const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'clave_secreta_super_segura'; 

app.use(express.json());

// 1. Base de datos en memoria (Tus estudiantes originales + usuarios del sistema)
let usuarios = []; 
let estudiantes = [
    {
        id: 1,
        firstName: "Juan",
        lastName: "Pérez",
        age: 20,
        email: "juan.perez@email.com",
        phone: "+53 7000 0000",
        address: { country: "El Salvador", city: "San Salvador" },
        isActive: true,
        courses: ["Matemáticas", "Programación", "Base de Datos"]
    },
    {
        id: 2,
        firstName: "Gustavo",
        lastName: "Palacios",
        age: 25,
        email: "gustavo.p@email.com",
        phone: "+53 7111 2222",
        address: { country: "El Salvador", city: "Santa Tecla" },
        isActive: true,
        courses: ["Backend Node.js", "Express.js"]
    }
];

// 2. Middlewares de protección (Verificación de Token y de Roles)
const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ mensaje: 'Acceso denegado. Token no proporcionado.' });
    }

    try {
        const verificado = jwt.verify(token, JWT_SECRET);
        req.usuario = verificado;
        next();
    } catch (error) {
        res.status(403).json({ mensaje: 'Token inválido o expirado.' });
    }
};

const esAdmin = (req, res, next) => {
    if (req.usuario && req.usuario.rol === 'Admin') {
        next();
    } else {
        return res.status(403).json({ mensaje: 'Acceso denegado. Se requieren permisos de Administrador.' });
    }
};

// 3. Endpoints de Autenticación (JWT y Bcrypt)

// Registro (Público) - Encripta la contraseña usando Bcrypt
app.post('/api/auth/register', async (req, res) => {
    const { nombre, email, password, rol } = req.body;
    if (!email || !password) return res.status(400).json({ mensaje: 'Email y contraseña requeridos.' });

    const salt = await bcrypt.genSalt(10);
    const passwordEncriptada = await bcrypt.hash(password, salt);

    const nuevoUsuario = {
        id: usuarios.length + 1,
        nombre,
        email,
        password: passwordEncriptada,
        rol: rol || 'Cliente' 
    };

    usuarios.push(nuevoUsuario);
    res.status(201).json({ mensaje: 'Usuario registrado con éxito.', usuario: { id: nuevoUsuario.id, email, rol: nuevoUsuario.rol } });
});

// Login (Público) - Genera el token JWT si las credenciales son correctas
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const usuario = usuarios.find(u => u.email === email);
    if (!usuario) return res.status(400).json({ mensaje: 'Credenciales incorrectas.' });

    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) return res.status(400).json({ mensaje: 'Credenciales incorrectas.' });

    const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, JWT_SECRET, { expiresIn: '2h' });
    res.status(200).json({ mensaje: 'Login exitoso', token });
});

// 4. Tus Endpoints del CRUD de Estudiantes protegidos

// GET - Obtener todos los estudiantes (Cualquier usuario logueado)
app.get('/api/estudiantes', verificarToken, (req, res) => {
    res.json(estudiantes);
});

// GET - Obtener un estudiante por ID (Cualquier usuario logueado)
app.get('/api/estudiantes/:id', verificarToken, (req, res) => {
    const estudiante = estudiantes.find(e => e.id === parseInt(req.params.id));
    if (!estudiante) return res.status(404).json({ mensaje: 'Estudiante no encontrado.' });
    res.json(estudiante);
});

// POST - Crear estudiante (Solo Administradores)
app.post('/api/estudiantes', verificarToken, esAdmin, (req, res) => {
    const nuevo = { id: estudiantes.length + 1, ...req.body };
    estudiantes.push(nuevo);
    res.status(201).json(nuevo);
});

// PUT - Modificar estudiante (Solo Administradores)
app.put('/api/estudiantes/:id', verificarToken, esAdmin, (req, res) => {
    const index = estudiantes.findIndex(e => e.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ mensaje: 'Estudiante no encontrado.' });
    estudiantes[index] = { ...estudiantes[index], ...req.body };
    res.json(estudiantes[index]);
});

// DELETE - Eliminar estudiante (Solo Administradores)
app.delete('/api/estudiantes/:id', verificarToken, esAdmin, (req, res) => {
    const index = estudiantes.findIndex(e => e.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ mensaje: 'Estudiante no encontrado.' });
    estudiantes.splice(index, 1);
    res.json({ mensaje: 'Estudiante eliminado con éxito.' });
});

app.listen(PORT, () => {
    console.log(`Servidor Express corriendo exitosamente en http://localhost:${PORT}`);
});