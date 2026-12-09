const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const apiRoutes = require('./routes/apiRoutes');

const app = express();

// Middlewares de seguridad y parseo JSON
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rutas de la API REST
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.json({ proyecto: 'API Mikhuy Huancayo', estado: 'Operativo' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor Mikhuy Huancayo corriendo en http://localhost:${PORT}`);
});