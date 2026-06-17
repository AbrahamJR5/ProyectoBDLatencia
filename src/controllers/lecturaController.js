const mongoose = require('mongoose');
const { performance } = require('perf_hooks');

const { Curso, Modulo, Quizz, Inscripcion, Usuario } = require('../models/ModeloA');
const { CursoOpt, InscripcionOpt } = require('../models/ModeloB');

exports.listarCursosA = async (req, res) => {
    const inicio = performance.now();
    const cursos = await Curso.find().lean();
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'R1', datos: cursos.length });
};

exports.listarCursosB = async (req, res) => {
    const inicio = performance.now();
    const cursos = await CursoOpt.find().select('-modulos').lean();
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'R1', datos: cursos.length });
};

exports.detalleCursoA = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    
    const curso = await Curso.findById(id).lean();
    if (!curso) return res.status(404).json({ error: 'No encontrado' });
    
    const modulos = await Modulo.find({ id_curso: id }).lean();
    for (let mod of modulos) {
        mod.quizz = await Quizz.findOne({ id_modulo: mod._id }).lean();
    }
    curso.modulos = modulos;
    
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'R2', datos: curso });
};

exports.detalleCursoB = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    
    const curso = await CursoOpt.findById(id).lean();
    
    const fin = performance.now();
    if (!curso) return res.status(404).json({ error: 'No encontrado' });
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'R2', datos: curso });
};

exports.verificarCuposA = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    const totalInscripciones = await Inscripcion.countDocuments({ id_curso: id, estado_inscripcion: 'activa' });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'R3', datos: totalInscripciones });
};

exports.verificarCuposB = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    const totalInscripciones = await InscripcionOpt.countDocuments({ id_curso: id, estado_inscripcion: 'activa' });
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'R3', datos: totalInscripciones });
};

exports.metricasCursoA = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    const metricas = await Inscripcion.aggregate([
        { $match: { id_curso: new mongoose.Types.ObjectId(id) } },
        { $group: { _id: "$estado_inscripcion", total: { $sum: 1 } } }
    ]);
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'R4', datos: metricas });
};

exports.metricasCursoB = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    const metricas = await InscripcionOpt.aggregate([
        { $match: { id_curso: new mongoose.Types.ObjectId(id) } },
        { $group: { _id: "$estado_inscripcion", total: { $sum: 1 } } }
    ]);
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'R4', datos: metricas });
};


exports.progresoEstudiantesA = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    const inscripciones = await Inscripcion.find({ id_curso: id })
        .populate('id_estudiante', 'nombre apellido email')
        .lean();
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'A', endpoint: 'R5', datos: inscripciones.length });
};

exports.progresoEstudiantesB = async (req, res) => {
    const { id } = req.params;
    const inicio = performance.now();
    const inscripciones = await InscripcionOpt.find({ id_curso: id })
        .select('estudiante_snapshot progreso_inscripcion estado_inscripcion')
        .lean();
    const fin = performance.now();
    res.json({ latencia: fin - inicio, modelo: 'B', endpoint: 'R5', datos: inscripciones.length });
};