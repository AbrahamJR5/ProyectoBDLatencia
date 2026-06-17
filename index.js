require('dotenv').config();

const express = require('express');
const connectDB = require('./src/config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

connectDB();

app.get('/', (req, res) => {
    res.send('API de Experimentación de Latencia Activa 🚀');
});

 app.use('/api', require('./src/routes/api'));

app.listen(PORT, () => {
    console.log(`⚙️  Servidor de Node.js corriendo en el puerto ${PORT}`);
});