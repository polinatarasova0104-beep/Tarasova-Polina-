const config = require('../config')
const AppError = require('../utils/AppError'); 

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({ 
      error: 'Не авторизован. Требуется базовая аутентификация' 
    });
  }

  const base64Credentials = authHeader.split(' ')[1];
  const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
  const [username, password] = credentials.split(':');

  if (username === config.ADMIN_USERNAME && password === config.ADMIN_PASSWORD) {
    next();
  } else {
    return res.status(401).json({ 
      error: 'Неверное имя пользователя или пароль' 
    });
  }
};

module.exports = authMiddleware;