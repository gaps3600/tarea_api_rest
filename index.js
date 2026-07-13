const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'clave_secreta_super_segura_para_el_restaurante';

app.use(express.json());

// ==========================================
// 🗄️ DATA EN MEMORIA
// ==========================================
let usuarios = [];
let mesas = [
    { id: 1, numero: 1, capacidad: 2, disponible: true, deleted_at: null },
    { id: 2, numero: 2, capacidad: 4, disponible: true, deleted_at: null },
    { id: 3, numero: 3, capacidad: 6, disponible: true, deleted_at: null }
];
let reservaciones = [];

// ==========================================
// 🛡️ MIDDLEWARES DE SEGURIDAD
// ==========================================
const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ mensaje: 'Acceso denegado. Token no proporcionado.' });

    try {
        const verificado = jwt.verify(token, JWT_SECRET);
        req.usuario = verificado;
        next();
    } catch (error) {
        res.status(403).json({ mensaje: 'Token inválido o expirado.' });
    }
};

const requireRole = (roleRequired) => {
    return (req, res, next) => {
        if (req.usuario && req.usuario.rol === roleRequired) {
            next();
        } else {
            return res.status(403).json({ mensaje: `Acceso denegado. Se requieren permisos de ${roleRequired}.` });
        }
    };
};

// ==========================================
// 📝 CONFIGURACIÓN DE SWAGGER DOCUMENTACIÓN
// ==========================================
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API REST para Gestión de Reservaciones - Restaurante',
            version: '1.0.0',
            description: 'API documentada con endpoints seguros, cifrado bcrypt y manejo de roles.',
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                }
            }
        },
        servers: [
            { url: `http://localhost:${PORT}`, description: 'Servidor Local' },
            { url: 'https://tarea-api-rest.onrender.com', description: 'Servidor en Producción (Render)' }
        ],
        paths: {
            "/api/auth/register": {
                "post": {
                    "summary": "Registro de nuevo usuario",
                    "tags": ["Autenticación"],
                    "responses": { "201": { "description": "Registrado" } }
                }
            },
            "/api/auth/login": {
                "post": {
                    "summary": "Inicio de sesión",
                    "tags": ["Autenticación"],
                    "responses": { "200": { "description": "Token generado" } }
                }
            },
            "/api/mesas": {
                "get": {
                    "summary": "Listar mesas",
                    "tags": ["Mesas"],
                    "responses": { "200": { "description": "Catálogo" } }
                }
            },
            "/api/reservaciones": {
                "post": {
                    "summary": "Crear reservación",
                    "tags": ["Reservaciones"],
                    "responses": { "201": { "description": "Confirmada" } }
                }
            }
        }
    },
    apis: [], 
};


const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// ==========================================
// 🔐 ENDPOINTS: AUTENTICACIÓN
// ==========================================
app.post('/api/auth/register', async (req, res) => {
    const { nombre, email, password, rol } = req.body;
    if (!email || !password || !nombre) return res.status(400).json({ mensaje: 'Todos los campos son obligatorios.' });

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

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const usuario = usuarios.find(u => u.email === email);
    if (!usuario) return res.status(400).json({ mensaje: 'Credenciales incorrectas.' });

    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) return res.status(400).json({ mensaje: 'Credenciales incorrectas.' });

    const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, JWT_SECRET, { expiresIn: '2h' });
    res.status(200).json({ mensaje: 'Login exitoso', token });
});

app.get('/api/auth/perfil', verificarToken, (req, res) => {
    const usuarioInfo = usuarios.find(u => u.id === req.usuario.id);
    res.json({ id: usuarioInfo.id, nombre: usuarioInfo.nombre, email: usuarioInfo.email, rol: usuarioInfo.rol });
});

// ==========================================
// 🍽️ ENDPOINTS: MESAS
// ==========================================
app.get('/api/mesas', (req, res) => {
    const activas = mesas.filter(m => m.deleted_at === null);
    res.json(activas);
});

app.get('/api/mesas/:id', (req, res) => {
    const mesa = mesas.find(m => m.id === parseInt(req.params.id) && m.deleted_at === null);
    if (!mesa) return res.status(404).json({ mensaje: 'Mesa no encontrada.' });
    res.json(mesa);
});

app.post('/api/mesas', verificarToken, requireRole('Admin'), (req, res) => {
    const { numero, capacidad } = req.body;
    const nuevaMesa = { id: mesas.length + 1, numero, capacidad, disponible: true, deleted_at: null };
    mesas.push(nuevaMesa);
    res.status(201).json(nuevaMesa);
});

app.put('/api/mesas/:id', verificarToken, requireRole('Admin'), (req, res) => {
    const mesa = mesas.find(m => m.id === parseInt(req.params.id) && m.deleted_at === null);
    if (!mesa) return res.status(404).json({ mensaje: 'Mesa no encontrada.' });
    Object.assign(mesa, req.body);
    res.json(mesa);
});

app.delete('/api/mesas/:id', verificarToken, requireRole('Admin'), (req, res) => {
    const mesa = mesas.find(m => m.id === parseInt(req.params.id));
    if (!mesa) return res.status(404).json({ mensaje: 'Mesa no encontrada.' });
    mesa.deleted_at = new Date(); 
    res.json({ mensaje: 'Mesa desactivada con éxito (Soft Delete).' });
});

// ==========================================
// 📅 ENDPOINTS: RESERVACIONES
// ==========================================
app.post('/api/reservaciones', verificarToken, requireRole('Cliente'), (req, res) => {
    const { mesa_id, fecha, hora, comensales } = req.body;

    const ocupada = reservaciones.some(r => r.mesa_id === mesa_id && r.fecha === fecha && r.hora === hora && r.estado !== 'Cancelada');
    if (ocupada) return res.status(400).json({ mensaje: 'La mesa ya se encuentra reservada en esa fecha y bloque de hora.' });

    const nuevaReserva = {
        id: reservaciones.length + 1,
        usuario_id: req.usuario.id,
        mesa_id,
        fecha,
        hora,
        comensales,
        estado: 'Confirmada'
    };
    reservaciones.push(nuevaReserva);
    res.status(201).json(nuevaReserva);
});

app.get('/api/reservaciones/mis', verificarToken, requireRole('Cliente'), (req, res) => {
    const misReservas = reservaciones.filter(r => r.usuario_id === req.usuario.id);
    res.json(misReservas);
});

app.get('/api/reservaciones', verificarToken, requireRole('Admin'), (req, res) => {
    res.json(reservaciones);
});

app.put('/api/reservaciones/:id/estado', verificarToken, requireRole('Admin'), (req, res) => {
    const reserva = reservaciones.find(r => r.id === parseInt(req.params.id));
    if (!reserva) return res.status(404).json({ mensaje: 'Reservación no encontrada.' });
    reserva.estado = req.body.estado;
    res.json(reserva);
});

app.delete('/api/reservaciones/:id', verificarToken, requireRole('Cliente'), (req, res) => {
    const reserva = reservaciones.find(r => r.id === parseInt(req.params.id) && r.usuario_id === req.usuario.id);
    if (!reserva) return res.status(404).json({ mensaje: 'Reservación no encontrada o no pertenece a su usuario.' });
    reserva.estado = 'Cancelada';
    res.json({ mensaje: 'Reservación cancelada con éxito.', reserva });
});

app.listen(PORT, () => {
    console.log(`Servidor de Reservaciones corriendo en http://localhost:${PORT}`);
    console.log(`Documentación interactiva disponible en http://localhost:${PORT}/api-docs`);
});