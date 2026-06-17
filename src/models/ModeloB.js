const mongoose = require('mongoose');

// ==========================================
// MODELO B: OPTIMIZADO (Embebido / Snapshots)
// ==========================================

const CursoOptSchema = new mongoose.Schema({
  nombre_curso: { type: String, required: true },
  descripcion_curso: { type: String, required: true },
  categoria_curso: { type: String, required: true },
  estado_curso: { type: String, enum: ['Publicado', 'Borrador'], required: true },
  modulos: [{
    nombre_modulo: { type: String, required: true },
    orden_modulo: { type: Number, required: true },
    duracion_modulo: { type: Number, required: true },
    quizz: {
      nombre_quizz: { type: String },
      puntaje_de_pase: { type: Number },
      tiempolimite: { type: Number }
    }
  }]
}, { timestamps: true });

const InscripcionOptSchema = new mongoose.Schema({
  id_estudiante: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  estudiante_snapshot: {
    nombre_completo: { type: String, required: true },
    email: { type: String, required: true }
  },
  id_curso: { type: mongoose.Schema.Types.ObjectId, ref: 'CursoOpt', required: true },
  curso_snapshot: {
    nombre_curso: { type: String, required: true },
    categoria: { type: String, required: true }
  },
  estado_inscripcion: { type: String, enum: ['activa', 'completada', 'baja'], required: true },
  progreso_inscripcion: { type: Number, default: 0 },
  fecha_inscripcion: { type: Date, default: Date.now }
});

module.exports = {
  CursoOpt: mongoose.model('CursoOpt', CursoOptSchema),
  InscripcionOpt: mongoose.model('InscripcionOpt', InscripcionOptSchema)
};

// En el modelo optimizado, las inscripciones usan el índice compuesto sobre los snapshots y el estado
InscripcionOptSchema.index({ id_curso: 1, estado_inscripcion: 1 });