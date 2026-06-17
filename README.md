# Benchmarking de Latencia: MongoDB en la Nube con Node.js y Mongoose

Este proyecto implementa un entorno de experimentación computacional para medir y comparar el impacto del diseño arquitectónico en bases de datos NoSQL (MongoDB Atlas). Se evalúan dos enfoques de modelado documental bajo escenarios de escalabilidad masiva (1,000, 10,000 y 100,000 registros), recolectando un total de 2,100 mediciones de latencia a lo largo de 35 iteraciones por caso de uso[cite: 1, 2].

## Caso de Uso: Sistema de Gestión de Cursos e Inscripciones

La plataforma simula las operaciones críticas de un entorno académico:
* Lecturas (R1-R5): Listado de cursos básicos, consulta de temarios complejos (módulos y evaluaciones), verificación de cupos, métricas de ventas y seguimiento del progreso de estudiantes[cite: 1, 2].
* Escrituras (W1-W5): Registro de usuarios, creación de cursos con estructuras anidadas, procesamiento de inscripciones transaccionales, actualizaciones de estado y persistencia de avance académico[cite: 1, 2].

---

## Arquitecturas Comparadas

### Modelo A: Estructura Referenciada (Propuesta Base)
* Diseño: Colecciones completamente normalizadas y separadas (cursos, modulos, quizzes, usuarios, inscripciones)[cite: 1, 2].
* Mecanismo: Vinculación lógica mediante referencias de Mongoose (ObjectId). Depende del uso de agregaciones lógicas ($lookup) en tiempo de ejecución para reconstruir la información anidada.

### Modelo B: Estructura Desnormalizada (Propuesta Optimizada)
* Diseño: Reducción de colecciones lógicas mediante patrones de diseño NoSQL.
* Mecanismo (Embedding): Los esquemas de módulos y evaluaciones se incrustan como arreglos de subdocumentos directamente dentro de los cursos[cite: 1].
* Mecanismo (Snapshots): La colección de inscripciones optimizada almacena capturas estáticas de los datos del estudiante y del curso al momento de la transacción, rompiendo dependencias históricas y eliminando lecturas cruzadas[cite: 1].

---

## Instrucciones de Configuración y Ejecución[cite: 1]

### 1. Requisitos Previos
* Runtime: Node.js (v18 o superior recomendado)[cite: 1]
* Base de Datos: Instancia activa en MongoDB Atlas (o clúster local)[cite: 1]

### 2. Instalación de Dependencias
Clona este repositorio, navega a la raíz del proyecto y reconstruye el entorno de ejecución:
```bash
npm install

3. Configuración de Variables de Enorno

MONGO_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/proyecto_latencia?retryWrites=true&w=majority

4. Población Masiva de Datos (Scripts Seeders)

# Escenario 1: 1,000 documentos
npm run seed:1k

# Escenario 2: 10,000 documentos
npm run seed:10k

# Escenario 3: 100,000 documentos
npm run seed:100k

5. Ejecución del Orquestador de Pruebas

npm run start:benchmark