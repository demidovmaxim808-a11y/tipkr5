// Пользовательский middleware для логирования запросов
const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.url;
  const ip = req.ip || req.connection.remoteAddress;
  
  console.log(`[${timestamp}] ${method} ${url} - IP: ${ip}`);
  
  // Логируем тело запроса для POST/PUT запросов
  if (['POST', 'PUT'].includes(method) && Object.keys(req.body).length > 0) {
    console.log('📦 Body:', req.body);
  }
  
  // Логируем query-параметры, если они есть
  if (Object.keys(req.query).length > 0) {
    console.log('❓ Query:', req.query);
  }
  
  // Логируем params, если они есть
  if (Object.keys(req.params).length > 0) {
    console.log('🔗 Params:', req.params);
  }
  
  next();
};

module.exports = logger;