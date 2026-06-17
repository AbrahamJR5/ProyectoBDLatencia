const express = require('express');
const router = express.Router();
const lecturasController = require('../controllers/lecturaController');
const escriturasController = require('../controllers/escrituraController');

// ==========================================
// Rutas de Lectura - Modelo A
// ==========================================
router.get('/modeloA/cursos', lecturasController.listarCursosA);
router.get('/modeloA/cursos/:id/detalle', lecturasController.detalleCursoA);
router.get('/modeloA/cursos/:id/cupos', lecturasController.verificarCuposA);
router.get('/modeloA/cursos/:id/metricas', lecturasController.metricasCursoA);
router.get('/modeloA/cursos/:id/progreso', lecturasController.progresoEstudiantesA);

// ==========================================
// Rutas de Lectura - Modelo B
// ==========================================
router.get('/modeloB/cursos', lecturasController.listarCursosB);
router.get('/modeloB/cursos/:id/detalle', lecturasController.detalleCursoB);
router.get('/modeloB/cursos/:id/cupos', lecturasController.verificarCuposB);
router.get('/modeloB/cursos/:id/metricas', lecturasController.metricasCursoB);
router.get('/modeloB/cursos/:id/progreso', lecturasController.progresoEstudiantesB);

// ==========================================
// Rutas de Escritura - Modelo A
// ==========================================
router.post('/modeloA/usuarios', escriturasController.registrarUsuarioA);
router.post('/modeloA/cursos', escriturasController.crearCursoA);
router.post('/modeloA/inscripciones', escriturasController.procesarInscripcionA);
router.patch('/modeloA/cursos/:id', escriturasController.actualizarCursoA);
router.patch('/modeloA/inscripciones/:id/progreso', escriturasController.marcarProgresoA);

// ==========================================
// Rutas de Escritura - Modelo B
// ==========================================
router.post('/modeloB/usuarios', escriturasController.registrarUsuarioB);
router.post('/modeloB/cursos', escriturasController.crearCursoB);
router.post('/modeloB/inscripciones', escriturasController.procesarInscripcionB);
router.patch('/modeloB/cursos/:id', escriturasController.actualizarCursoB);
router.patch('/modeloB/inscripciones/:id/progreso', escriturasController.marcarProgresoB);

module.exports = router;