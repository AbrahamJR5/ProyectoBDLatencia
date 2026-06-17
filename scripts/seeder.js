require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = require('../src/config/db');

const { Curso, Modulo, Quizz, Usuario, Inscripcion } = require('../src/models/ModeloA');
const { CursoOpt, InscripcionOpt } = require('../src/models/ModeloB');

async function seedData(targetVolume) {
  await connectDB();
  console.log(`Iniciando carga de ${targetVolume} documentos base...`);
  await Promise.all([
    Curso.deleteMany(), Modulo.deleteMany(), Quizz.deleteMany(),
    Usuario.deleteMany(), Inscripcion.deleteMany(),
    CursoOpt.deleteMany(), InscripcionOpt.deleteMany()
  ]);
  console.log('🧹 Colecciones limpias.');

  const usuariosData = [];
  const numUsuarios = Math.floor(targetVolume * 0.50);
  const numCursos = Math.floor((targetVolume * 0.50) / 4);

  for (let i = 0; i < numUsuarios; i++) {
    usuariosData.push({
      nombre: `Estudiante${i}`,
      apellido: `Prueba${i}`,
      email: `estudiante${i}@ejemplo.com`,
      rol: 'Estudiante'
    });
  }
  const usuariosInsertados = await Usuario.insertMany(usuariosData);
  console.log(`✔️ ${usuariosInsertados.length} usuarios insertados.`);

  for (let i = 0; i < numCursos; i++) {
    const nuevoCurso = await Curso.create({
      nombre_curso: `Curso de Tecnología ${i}`,
      descripcion_curso: `Fundamentos y nivel avanzado ${i}`,
      categoria_curso: 'Tecnología',
      estado_curso: 'Publicado',
      nivelcomplejidad_curso: 'Intermedio'
    });

    const nuevoModulo = await Modulo.create({
      id_curso: nuevoCurso._id,
      nombre_modulo: `Fundamentos ${i}`,
      orden_modulo: 1,
      duracion_modulo: 45,
      tipo_modulo: 'Video',
      estado_modulo: 'publicado'
    });

    await Quizz.create({
      id_modulo: nuevoModulo._id,
      nombre_quizz: `Examen ${i}`,
      puntaje_de_pase: 70,
      tiempolimite_quizz: 30
    });

    await CursoOpt.create({
      nombre_curso: `Curso de Tecnología ${i}`,
      descripcion_curso: `Fundamentos y nivel avanzado ${i}`,
      categoria_curso: 'Tecnología',
      estado_curso: 'Publicado',
      modulos: [{
        nombre_modulo: `Fundamentos ${i}`,
        orden_modulo: 1,
        duracion_modulo: 45,
        quizz: { nombre_quizz: `Examen ${i}`, puntaje_de_pase: 70, tiempolimite: 30 }
      }]
    });
  }
  
  console.log(`${numCursos} Cursos insertados exitosamente en ambos modelos.`);
  console.log('Carga masiva finalizada. Base de datos lista para el experimento.');
  process.exit();
}

seedData(100000);