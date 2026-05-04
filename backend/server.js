const express = require('express');
const cors = require('cors');
const path = require('path');
const { conectar } = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

let db;

conectar().then(pool => {
    db = pool;
    inicializarTabla();
}).catch(err => {
    console.error('No se pudo conectar a la base de datos:', err);
});

// Middleware para verificar que la DB esté lista
function checkDb(req, res, next) {
    if (!db) {
        return res.status(503).json({ error: 'Base de datos no disponible' });
    }
    next();
}

function inicializarTabla() {
    const sql = `
        CREATE TABLE IF NOT EXISTS productos (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nombre VARCHAR(255) NOT NULL UNIQUE,
            precio DECIMAL(10,2) NOT NULL,
            stock INT NOT NULL DEFAULT 0,
            minimo INT NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `;
    db.query(sql)
        .then(() => console.log('Tabla productos inicializada'))
        .catch(err => console.error('Error creando tabla:', err));
}

app.get('/api/productos', checkDb, async (req, res) => {
    try {
        console.log('GET /api/productos - solicitado');
        const [rows] = await db.query('SELECT * FROM productos ORDER BY nombre ASC');
        console.log('Productos encontrados:', rows.length);
        res.json(rows);
    } catch (error) {
        console.error('Error en GET /api/productos:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/productos', checkDb, async (req, res) => {
    console.log('POST /api/productos - datos:', req.body);
    const { nombre, precio, stock, minimo } = req.body;

    if (!nombre || !precio || stock === undefined || minimo === undefined) {
        return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    if (precio <= 0) {
        return res.status(400).json({ error: 'El precio debe ser mayor a 0' });
    }

    if (stock < 0) {
        return res.status(400).json({ error: 'El stock no puede ser negativo' });
    }

    if (minimo < 0) {
        return res.status(400).json({ error: 'El stock mínimo no puede ser negativo' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO productos (nombre, precio, stock, minimo) VALUES (?, ?, ?, ?)',
            [nombre, precio, stock, minimo]
        );
        res.status(201).json({ id: result.insertId, message: 'Producto creado' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Ya existe un producto con ese nombre' });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

app.put('/api/productos/:id/stock', checkDb, async (req, res) => {
    const { id } = req.params;
    const { cantidad } = req.body;

    if (!cantidad || cantidad <= 0) {
        return res.status(400).json({ error: 'Cantidad inválida' });
    }

    try {
        const [result] = await db.query(
            'UPDATE productos SET stock = stock - ? WHERE id = ? AND stock >= ?',
            [cantidad, id, cantidad]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({ error: 'Stock insuficiente o producto no encontrado' });
        }

        res.json({ message: 'Venta registrada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
