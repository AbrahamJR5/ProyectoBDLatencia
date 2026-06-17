const { performance } = require('perf_hooks');
const mongoose = require('mongoose');
const { Curso, Modulo, Quizz, Inscripcion, Usuario } = require('../models/ModeloA');
const { CursoOpt, InscripcionOpt } = require('../models/ModeloB');

exports.registrarUsuarioA = async (req, res) => {
    const inicio = performance.now();
    const usuario = await Usuario.create({
        nombre: 'Nuevo', apellido: 'Estudiante', email: `test_${Date.now()}@test.com`, rol: 'Estudiante'
    });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'W1', id: usuario._id });
};

exports.registrarUsuarioB = async (req, res) => {
    const inicio = performance.now();
    const usuario = await Usuario.create({
        nombre: 'Nuevo', apellido: 'Estudiante Opt', email: `testopt_${Date.now()}@test.com`, rol: 'Estudiante'
    });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'W1', id: usuario._id });
};

exports.crearCursoA = async (req, res) => {
    const inicio = performance.now();
    const curso = await Curso.create({
        nombre_curso: 'Curso Nuevo A', descripcion_curso: 'Desc', categoria_curso: 'Tecnología', estado_curso: 'Borrador', nivelcomplejidad_curso: 'Básico'
    });
    const modulo = await Modulo.create({
        id_curso: curso._id, nombre_modulo: 'Mod 1', orden_modulo: 1, duracion_modulo: 10, tipo_modulo: 'Texto', estado_modulo: 'borrador'
    });
    await Quizz.create({
        id_modulo: modulo._id, nombre_quizz: 'Quiz 1', puntaje_de_pase: 60, tiempolimite_quizz: 15
    });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'W2' });
};

exports.crearCursoB = async (req, res) => {
    const inicio = performance.now();
    await CursoOpt.create({
        nombre_curso: 'Curso Nuevo B', descripcion_curso: 'Desc', categoria_curso: 'Tecnología', estado_curso: 'Borrador',
        modulos: [{
            nombre_modulo: 'Mod 1', orden_modulo: 1, duracion_modulo: 10, quizz: { nombre_quizz: 'Quiz 1', puntaje_de_pase: 60, tiempolimite: 15 }
        }]
    });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'W2' });
};

exports.procesarInscripcionA = async (req, res) => {
    const { idUsuario, idCurso } = req.body;
    const inicio = performance.now();
    await Inscripcion.create({
        id_estudiante: idUsuario, id_curso: idCurso, estado_inscripcion: 'activa'
    });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'W3' });
};

exports.procesarInscripcionB = async (req, res) => {
    const { idUsuario, idCurso } = req.body;
    const inicio = performance.now();
    
    const usuario = await Usuario.findById(idUsuario).lean();
    const curso = await CursoOpt.findById(idCurso).lean();
    
    await InscripcionOpt.create({
        id_estudiante: idUsuario,
        estudiante_snapshot: { nombre_completo: `${usuario.nombre} ${usuario.apellido}`, email: usuario.email },
        id_curso: idCurso,
        curso_snapshot: { nombre_curso: curso.nombre_curso, categoria: curso.categoria_curso },
        estado_inscripcion: 'activa'
    });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'W3' });
};

exports.actualizarCursoA = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    await Curso.findByIdAndUpdate(id, { estado_curso: 'Publicado' });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'W4' });
};

exports.actualizarCursoB = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    await CursoOpt.findByIdAndUpdate(id, { estado_curso: 'Publicado' });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'W4' });
};

exports.marcarProgresoA = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    await Inscripcion.findByIdAndUpdate(id, { $inc: { progreso_inscripcion: 10 } });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'W5' });
};

exports.marcarProgresoB = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    await InscripcionOpt.findByIdAndUpdate(id, { $inc: { progreso_inscripcion: 10 } });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'W5' });
};