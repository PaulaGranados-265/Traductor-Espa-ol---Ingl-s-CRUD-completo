const { Pool } = require('pg');

// Configuración de PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'traductor_db',
  password: process.env.DB_PASSWORD || '2006',
  port: process.env.DB_PORT || 5432,
});

// Función para inicializar la base de datos
const initDB = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS palabras (
      id SERIAL PRIMARY KEY,
      espanol VARCHAR(255) NOT NULL,
      ingles VARCHAR(255) NOT NULL,
      categoria VARCHAR(100),
      fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_espanol ON palabras(LOWER(espanol));
    CREATE INDEX IF NOT EXISTS idx_ingles ON palabras(LOWER(ingles));
  `;
  
  try {
    await pool.query(query);
    console.log('✅ Base de datos inicializada correctamente');
  } catch (err) {
    console.error('❌ Error al crear tabla:', err.message);
  }
};

module.exports = { pool, initDB };