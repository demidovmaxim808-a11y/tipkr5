/**
 * Конвертирует температуру между шкалами
 * Поддерживаемые шкалы: C (Цельсий), F (Фаренгейт), K (Кельвин)
 */
const convertTemperature = (req, res) => {
  try {
    const { value, from, to } = req.method === 'POST' ? req.body : req.query;
    
    // Валидация входных данных
    if (!value || !from || !to) {
      return res.status(400).json({
        error: 'Необходимы параметры: value, from, to',
        example: '/api/convert?value=100&from=C&to=F'
      });
    }
    
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return res.status(400).json({ error: 'Значение температуры должно быть числом' });
    }
    
    const validScales = ['C', 'F', 'K'];
    if (!validScales.includes(from.toUpperCase()) || !validScales.includes(to.toUpperCase())) {
      return res.status(400).json({ 
        error: 'Неверная температурная шкала',
        validScales: ['C (Цельсий)', 'F (Фаренгейт)', 'K (Кельвин)']
      });
    }
    
    // Конвертация
    let result;
    const fromUpper = from.toUpperCase();
    const toUpper = to.toUpperCase();
    
    // Если шкалы одинаковые
    if (fromUpper === toUpper) {
      result = numValue;
    } else {
      // Сначала конвертируем в Цельсий
      let inCelsius;
      switch (fromUpper) {
        case 'C':
          inCelsius = numValue;
          break;
        case 'F':
          inCelsius = (numValue - 32) * 5/9;
          break;
        case 'K':
          inCelsius = numValue - 273.15;
          break;
      }
      
      // Затем конвертируем из Цельсий в целевую шкалу
      switch (toUpper) {
        case 'C':
          result = inCelsius;
          break;
        case 'F':
          result = (inCelsius * 9/5) + 32;
          break;
        case 'K':
          result = inCelsius + 273.15;
          break;
      }
    }
    
    // Форматируем результат
    const formattedResult = Math.round(result * 100) / 100;
    
    const response = {
      value: numValue,
      from: fromUpper,
      to: toUpper,
      result: formattedResult,
      formula: getFormula(fromUpper, toUpper, numValue, formattedResult),
      timestamp: new Date().toISOString()
    };
    
    res.json(response);
    
    return response;
  } catch (error) {
    console.error('Ошибка конвертации:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера', details: error.message });
  }
};

/**
 * Возвращает формулу конвертации для отображения
 */
const getFormula = (from, to, value, result) => {
  const formulas = {
    'C->F': `${value}°C × 9/5 + 32 = ${result}°F`,
    'F->C': `(${value}°F - 32) × 5/9 = ${result}°C`,
    'C->K': `${value}°C + 273.15 = ${result}K`,
    'K->C': `${value}K - 273.15 = ${result}°C`,
    'F->K': `(${value}°F - 32) × 5/9 + 273.15 = ${result}K`,
    'K->F': `(${value}K - 273.15) × 9/5 + 32 = ${result}°F`
  };
  
  return formulas[`${from}->${to}`] || 'Прямая конвертация';
};

/**
 * Получить историю конвертаций
 */
const getAllConversions = (req, res, history) => {
  const limit = parseInt(req.query.limit) || 10;
  const limitedHistory = history.slice(0, limit);
  
  res.json({
    count: limitedHistory.length,
    total: history.length,
    history: limitedHistory
  });
};

/**
 * Добавить запись в историю
 */
const addConversionHistory = (req, res, history, conversion) => {
  history.unshift(conversion);
  if (history.length > 50) {
    history.pop();
  }
  res.status(201).json({ message: 'Запись добавлена в историю', conversion });
};

/**
 * Очистить историю
 */
const clearHistory = (req, res, history) => {
  const count = history.length;
  history.length = 0;
  res.json({ message: 'История очищена', deletedCount: count });
};

module.exports = {
  convertTemperature,
  getAllConversions,
  addConversionHistory,
  clearHistory
};