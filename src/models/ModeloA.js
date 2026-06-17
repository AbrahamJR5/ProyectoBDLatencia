const mongoose = require('mongoose');

// ==========================================
// MODELO A: ORIGINAL (Normalizado / Referenciado)
// ==========================================

const CursoSchema = new mongoose.Schema({
  nombre_curso: { type: String, required: true },
  descripcion_curso: { type: String, required: true },
  categoria_curso: { type: String, required: true },
  estado_curso: { type: String, enum: ['Publicado', 'Borrador'], required: true },
  nivelcomplejidad_curso: { type: String, required: true }
}, { timestamps: true });

const ModuloSchema = new mongoose.Schema({
  id_curso: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
  nombre_modulo: { type: String, required: true },
  orden_modulo: { type: Number, required: true },
  duracion_modulo: { type: Number, required: true },
  tipo_modulo: { type: String, required: true },
  estado_modulo: { type: String, required: true }
});

const QuizzSchema = new mongoose.Schema({
  id_modulo: { type: mongoose.Schema.Types.ObjectId, ref: 'Modulo', required: true },
  nombre_quizz: { type: String, required: true },
  puntaje_de_pase: { type: Number, required: true },
  tiempolimite_quizz: { type: Number, required: true }
});

const UsuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  apellido: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  rol: { type: String, enum: ['Estudiante', 'Profesor'], required: true }
});

const InscripcionSchema = new mongoose.Schema({
  id_estudiante: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  id_curso: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
  estado_inscripcion: { type: String, enum: ['activa', 'completada', 'baja'], required: true },
  progreso_inscripcion: { type: Number, default: 0 },
  fecha_inscripcion: { type: Date, default: Date.now }
});

module.exports = {
  Curso: mongoose.model('Curso', CursoSchema),
  Modulo: mongoose.model('Modulo', ModuloSchema),
  Quizz: mongoose.model('Quizz', QuizzSchema),
  Usuario: mongoose.model('Usuario', UsuarioSchema),
  Inscripcion: mongoose.model('Inscripcion', InscripcionSchema)
};

// Índice para optimizar las búsquedas de módulos por curso
ModuloSchema.index({ id_curso: 1 });

// Índice para optimizar los exámenes de un módulo
QuizzSchema.index({ id_modulo: 1 });

// Índice compuesto para optimizar cupos (R3) y métricas de venta (R4)
InscripcionSchema.index({ id_curso: 1, estado_inscripcion: 1 });