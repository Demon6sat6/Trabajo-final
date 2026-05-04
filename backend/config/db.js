const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

async function conectar() {
    try {
        pool = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        // Verificar que la conexión funciona
        const conn = await pool.getConnection();
        console.log('Conectado a MySQL');
        conn.release();
        return pool;
    } catch (error) {
        console.error('Error conectando a MySQL:', error.message);
        throw error;
    }
}

function getConnection() {
    return pool;
}

module.exports = { conectar, getConnection };
