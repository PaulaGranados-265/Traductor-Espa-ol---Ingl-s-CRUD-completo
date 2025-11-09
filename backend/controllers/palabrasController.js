const { pool } = require('../config/database');

// Crear palabra
const crearPalabra = async (req, res) => {
  const { espanol, ingles, categoria } = req.body;
  
  if (!espanol || !ingles) {
    return res.status(400).json({ 
      error: 'Los campos español e inglés son obligatorios' 
    });
  }

  try {
    const result = await pool.query(
      'INSERT INTO palabras (espanol, ingles, categoria) VALUES ($1, $2, $3) RETURNING *',
      [espanol.trim(), ingles.trim(), categoria?.trim() || null]
    );
    
    res.status(201).json({
      message: 'Palabra creada exitosamente',
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error al crear palabra:', err);
    res.status(500).json({ 
      error: 'Error al crear palabra', 
      details: err.message 
    });
  }
};

// Obtener todas las palabras
const obtenerPalabras = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM palabras ORDER BY fecha_creacion DESC'
    );
    
    res.json({
      total: result.rows.length,
      data: result.rows
    });
  } catch (err) {
    console.error('Error al obtener palabras:', err);
    res.status(500).json({ 
      error: 'Error al obtener palabras', 
      details: err.message 
    });
  }
};

// Obtener palabra por ID
const obtenerPalabraPorId = async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'SELECT * FROM palabras WHERE id = $1', 
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Palabra no encontrada' });
    }
    
    res.json({ data: result.rows[0] });
  } catch (err) {
    console.error('Error al obtener palabra:', err);
    res.status(500).json({ 
      error: 'Error al obtener palabra', 
      details: err.message 
    });
  }
};

// Traducir palabra
const traducirPalabra = async (req, res) => {
  const { palabra, idioma } = req.query;
  
  if (!palabra || !idioma) {
    return res.status(400).json({ 
      error: 'Los parámetros palabra e idioma son obligatorios' 
    });
  }

  try {
    let query, column;
    
    if (idioma === 'es-en') {
      query = 'SELECT * FROM palabras WHERE LOWER(espanol) = LOWER($1)';
      column = 'ingles';
    } else if (idioma === 'en-es') {
      query = 'SELECT * FROM palabras WHERE LOWER(ingles) = LOWER($1)';
      column = 'espanol';
    } else {
      return res.status(400).json({ 
        error: 'Idioma no válido. Use es-en o en-es' 
      });
    }
    
    const result = await pool.query(query, [palabra.trim()]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Traducción no encontrada',
        sugerencia: 'Intenta agregar esta palabra al diccionario'
      });
    }
    
    res.json({
      original: palabra,
      traduccion: result.rows[0][column],
      categoria: result.rows[0].categoria,
      id: result.rows[0].id
    });
  } catch (err) {
    console.error('Error al traducir:', err);
    res.status(500).json({ 
      error: 'Error al traducir', 
      details: err.message 
    });
  }
};

// Actualizar palabra
const actualizarPalabra = async (req, res) => {
  const { id } = req.params;
  const { espanol, ingles, categoria } = req.body;
  
  if (!espanol || !ingles) {
    return res.status(400).json({ 
      error: 'Los campos español e inglés son obligatorios' 
    });
  }

  try {
    const result = await pool.query(
      `UPDATE palabras 
       SET espanol = $1, ingles = $2, categoria = $3, 
           fecha_actualizacion = CURRENT_TIMESTAMP 
       WHERE id = $4 
       RETURNING *`,
      [espanol.trim(), ingles.trim(), categoria?.trim() || null, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Palabra no encontrada' });
    }
    
    res.json({
      message: 'Palabra actualizada exitosamente',
      data: result.rows[0]
    });
  } catch (err) {
    console.error('Error al actualizar palabra:', err);
    res.status(500).json({ 
      error: 'Error al actualizar palabra', 
      details: err.message 
    });
  }
};

// Eliminar palabra
const eliminarPalabra = async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query(
      'DELETE FROM palabras WHERE id = $1 RETURNING *', 
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Palabra no encontrada' });
    }
    
    res.json({ 
      message: 'Palabra eliminada exitosamente', 
      data: result.rows[0] 
    });
  } catch (err) {
    console.error('Error al eliminar palabra:', err);
    res.status(500).json({ 
      error: 'Error al eliminar palabra', 
      details: err.message 
    });
  }
};

module.exports = {
  crearPalabra,
  obtenerPalabras,
  obtenerPalabraPorId,
  traducirPalabra,
  actualizarPalabra,
  eliminarPalabra
};