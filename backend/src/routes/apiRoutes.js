const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');
const loteCtrl = require('../controllers/loteController');
const reservaCtrl = require('../controllers/reservaController');
const { verificarToken, permitirRoles } = require('../middlewares/authMiddleware');

// Rutas públicas
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.get('/impacto', reservaCtrl.metricasImpacto);

// Rutas de Lotes (CRUD)
router.get('/lotes', verificarToken, loteCtrl.obtenerLotes);
router.get('/lotes/mis-lotes', verificarToken, permitirRoles('DONANTE'), loteCtrl.obtenerMisLotes);
router.post('/lotes', verificarToken, permitirRoles('DONANTE'), loteCtrl.crearLote);
router.put('/lotes/:id', verificarToken, permitirRoles('DONANTE'), loteCtrl.actualizarLote);
router.delete('/lotes/:id', verificarToken, permitirRoles('DONANTE'), loteCtrl.eliminarLote);

// Rutas de Reservas y Entregas
router.post('/reservas', verificarToken, permitirRoles('COMEDOR'), reservaCtrl.reservarLote);
router.get('/reservas/mis-reservas', verificarToken, permitirRoles('COMEDOR'), reservaCtrl.misReservas);
router.patch('/reservas/:id/entregar', verificarToken, permitirRoles('DONANTE'), reservaCtrl.confirmarEntrega);

module.exports = router;