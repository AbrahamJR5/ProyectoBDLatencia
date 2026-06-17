require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');


const connectDB = require('../src/config/db');
const { Curso, Usuario, Inscripcion } = require('../src/models/ModeloA');
const { CursoOpt, InscripcionOpt } = require('../src/models/ModeloB');


const iteraciones = 35;  
const volumen = process.argv[2] || 1000; 
const archivoCSV = path.join(__dirname, '../data/resultados.csv');
const baseUrl = 'http://localhost:3000/api';

async function ejecutarPeticion(url, metodo = 'GET', body = null) {
    const opciones = { method: metodo, headers: { 'Content-Type': 'application/json' } };
    if (body) opciones.body = JSON.stringify(body);
    
    const respuesta = await fetch(url, opciones);
    return await respuesta.json();
}

async function iniciarOrquestador() {
    await connectDB();
    console.log(`\nIniciando orquestador para volumen: ${volumen} documentos`);


    if (!fs.existsSync(archivoCSV)) {
        if (!fs.existsSync(path.dirname(archivoCSV))) {
            fs.mkdirSync(path.dirname(archivoCSV));
        }
        fs.writeFileSync(archivoCSV, 'Modelo,Volumen,Endpoint,Iteracion,Latencia_ms\n');
    }

    const cursoA = await Curso.findOne();
    const usuario = await Usuario.findOne();
    const cursoB = await CursoOpt.findOne();


    let inscripcionA = await Inscripcion.findOne();
    if (!inscripcionA) {
        inscripcionA = await Inscripcion.create({ id_estudiante: usuario._id, id_curso: cursoA._id, estado_inscripcion: 'activa' });
    }
    
    let inscripcionB = await InscripcionOpt.findOne();
    if (!inscripcionB) {
        inscripcionB = await InscripcionOpt.create({ 
            id_estudiante: usuario._id, 
            estudiante_snapshot: { nombre_completo: `${usuario.nombre} ${usuario.apellido}`, email: usuario.email },
            id_curso: cursoB._id, 
            curso_snapshot: { nombre_curso: cursoB.nombre_curso, categoria: cursoB.categoria_curso },
            estado_inscripcion: 'activa' 
        });
    }

    const endpointsA = [
        { ep: 'R1', url: `${baseUrl}/modeloA/cursos`, met: 'GET' },
        { ep: 'R2', url: `${baseUrl}/modeloA/cursos/${cursoA._id}/detalle`, met: 'GET' },
        { ep: 'R3', url: `${baseUrl}/modeloA/cursos/${cursoA._id}/cupos`, met: 'GET' },
        { ep: 'R4', url: `${baseUrl}/modeloA/cursos/${cursoA._id}/metricas`, met: 'GET' },
        { ep: 'R5', url: `${baseUrl}/modeloA/cursos/${cursoA._id}/progreso`, met: 'GET' },
        { ep: 'W1', url: `${baseUrl}/modeloA/usuarios`, met: 'POST', body: {} },
        { ep: 'W2', url: `${baseUrl}/modeloA/cursos`, met: 'POST', body: {} },
        { ep: 'W3', url: `${baseUrl}/modeloA/inscripciones`, met: 'POST', body: { idUsuario: usuario._id, idCurso: cursoA._id } },
        { ep: 'W4', url: `${baseUrl}/modeloA/cursos/${cursoA._id}`, met: 'PATCH', body: {} },
        { ep: 'W5', url: `${baseUrl}/modeloA/inscripciones/${inscripcionA._id}/progreso`, met: 'PATCH', body: {} }
    ];

    const endpointsB = [
        { ep: 'R1', url: `${baseUrl}/modeloB/cursos`, met: 'GET' },
        { ep: 'R2', url: `${baseUrl}/modeloB/cursos/${cursoB._id}/detalle`, met: 'GET' },
        { ep: 'R3', url: `${baseUrl}/modeloB/cursos/${cursoB._id}/cupos`, met: 'GET' },
        { ep: 'R4', url: `${baseUrl}/modeloB/cursos/${cursoB._id}/metricas`, met: 'GET' },
        { ep: 'R5', url: `${baseUrl}/modeloB/cursos/${cursoB._id}/progreso`, met: 'GET' },
        { ep: 'W1', url: `${baseUrl}/modeloB/usuarios`, met: 'POST', body: {} },
        { ep: 'W2', url: `${baseUrl}/modeloB/cursos`, met: 'POST', body: {} },
        { ep: 'W3', url: `${baseUrl}/modeloB/inscripciones`, met: 'POST', body: { idUsuario: usuario._id, idCurso: cursoB._id } },
        { ep: 'W4', url: `${baseUrl}/modeloB/cursos/${cursoB._id}`, met: 'PATCH', body: {} },
        { ep: 'W5', url: `${baseUrl}/modeloB/inscripciones/${inscripcionB._id}/progreso`, met: 'PATCH', body: {} }
    ];

    const todosLosEndpoints = [...endpointsA, ...endpointsB];

    for (const test of todosLosEndpoints) {
        console.log(`⏱Ejecutando 35 iteraciones para ${test.ep} (${test.url.includes('modeloA') ? 'Modelo A' : 'Modelo B'})...`);
        for (let i = 1; i <= iteraciones; i++) {
            const resultado = await ejecutarPeticion(test.url, test.met, test.body);
            
            const latenciaAnotada = resultado.latencia ? resultado.latencia.toFixed(4) : 'ERROR';
            
            const linea = `${test.url.includes('modeloA') ? 'A' : 'B'},${volumen},${test.ep},${i},${latenciaAnotada}\n`;
            fs.appendFileSync(archivoCSV, linea);
        }
    }

    console.log(`\n Experimento completado para ${volumen} documentos.`);
    console.log(`Los resultados se han guardado exitosamente en: data/resultados.csv`);
    process.exit();
}

iniciarOrquestador();