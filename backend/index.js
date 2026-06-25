const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { startMonitoring } = require('./src/services/monitoringService');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/switches', require('./src/routers/switches'));
app.use('/api/auth', require('./src/routers/auth'));
app.use('/api/stats', require('./src/routers/stats'));
app.use('/api/alerts', require('./src/routers/alerts'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  startMonitoring();
});