const express = require('express');
const router = express.Router();
const { 
  convertTemperature,
  getAllConversions,
  addConversionHistory,
  clearHistory 
} = require('../controllers/temperatureController');

// Массив для хранения истории конвертаций (вместо БД)
let conversionHistory = [];

// Middleware для добавления истории (демонстрация вложенных middleware)
const addToHistory = (req, res, next) => {
  if (req.method === 'GET' && req.query.value) {
    const conversion = {
      timestamp: new Date().toISOString(),
      value: parseFloat(req.query.value),
      from: req.query.from,
      to: req.query.to,
      result: null // будет добавлено после конвертации
    };
    
    // Сохраняем в запросе для использования в контроллере
    req.conversionRecord = conversion;
    
    // Добавляем в историю после отправки ответа
    res.on('finish', () => {
      if (req.conversionResult) {
        conversion.result = req.conversionResult;
        conversionHistory.unshift(conversion);
        
        // Ограничиваем историю 50 записями
        if (conversionHistory.length > 50) {
          conversionHistory = conversionHistory.slice(0, 50);
        }
      }
    });
  }
  
  next();
};

// Маршруты
router.get('/convert', addToHistory, (req, res) => {
  const result = convertTemperature(req, res);
  if (result && req.conversionRecord) {
    req.conversionResult = result.result;
  }
});

router.post('/convert', (req, res) => {
  convertTemperature(req, res);
});

// Получить историю конвертаций
router.get('/history', (req, res) => {
  getAllConversions(req, res, conversionHistory);
});

// Очистить историю
router.delete('/history', (req, res) => {
  clearHistory(req, res, conversionHistory);
});

// Конвертация через параметры URL
router.get('/convert/:from/:to/:value', addToHistory, (req, res) => {
  // Преобразуем params в query для использования существующего контроллера
  req.query = {
    from: req.params.from,
    to: req.params.to,
    value: req.params.value
  };
  
  const result = convertTemperature(req, res);
  if (result && req.conversionRecord) {
    req.conversionResult = result.result;
  }
});

module.exports = router;