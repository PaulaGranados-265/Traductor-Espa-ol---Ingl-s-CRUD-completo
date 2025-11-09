const express = require('express');
const router = express.Router();
const {
  crearPalabra,
  obtenerPalabras,
  obtenerPalabraPorId,
  traducirPalabra,
  actualizarPalabra,
  eliminarPalabra
} = require('../controllers/palabrasController');

// Ruta para traducir
router.get('/traducir', traducirPalabra);

// CRUD básico
router.post('/', crearPalabra);
router.get('/', obtenerPalabras);
router.get('/:id', obtenerPalabraPorId);
router.put('/:id', actualizarPalabra);
router.delete('/:id', eliminarPalabra);

module.exports = router;