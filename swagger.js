const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Магазина техники',
      version: '1.0.0',
      description: 'Документация для REST API интернет-магазина техники',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Локальный сервер разработки',
      },
    ],
    components: {
      securitySchemes: {
        basicAuth: {
          type: 'http',
          scheme: 'basic',
          description: 'Базовая аутентификация (логин/пароль из config.js)',
        },
      },
    },
  },
  // Путь к файлам с описанием API
  apis: ['./docs/*.yaml'],
};

const specs = swaggerJSDoc(options);
module.exports = specs;