const express = require('express');
const temperatureRoutes = require('./routes/temperatureRoutes');
const logger = require('./middleware/logger');

const app = express();

// Middleware для парсинга JSON и URL-encoded данных
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Пользовательский middleware для логирования
app.use(logger);

// Раздача статических файлов из папки public
app.use(express.static('src/public'));

// Маршруты API
app.use('/api', temperatureRoutes);

// Обработка 404 ошибки
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Маршрут не найден',
    availableRoutes: {
      api: '/api/convert',
      static: '/ (HTML интерфейс)'
    }
  });
});

module.exports = app;