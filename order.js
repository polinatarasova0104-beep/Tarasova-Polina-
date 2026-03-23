const { body, param, query } = require('express-validator');
const config = require('../config');

exports.createOrder = [
  body('customerId')
    .isInt().withMessage('ID клиента должно быть числом'),
  
  body('pvzId')
    .isInt().withMessage('ID ПВЗ должно быть числом'),
  
  body('status')
    .optional()
    .isIn(config.ORDER_STATUSES)
    .withMessage(`Статус должен быть одним из: ${config.ORDER_STATUSES.join(', ')}`),
  
  body('items')
    .isArray({ min: 1 }).withMessage('Должен быть хотя бы один товар'),
  
  body('items.*.productName')
    .isString().withMessage('Название товара должно быть строкой')
    .notEmpty().withMessage('Название товара не может быть пустым'),
  
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Количество должно быть целым числом больше 0'),
  
  body('items.*.price')
    .isFloat({ min: 0 }).withMessage('Цена должна быть числом больше или равным 0'),
];

exports.updateOrder = [
  param('id')
    .isInt().withMessage('ID заказа должно быть числом'),
  
  body('status')
    .optional()
    .isIn(config.ORDER_STATUSES)
    .withMessage(`Статус должен быть одним из: ${config.ORDER_STATUSES.join(', ')}`),
  
  body('pvzId')
    .optional()
    .isInt().withMessage('ID ПВЗ должно быть числом'),
];

exports.getAllOrdersQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Страница должна быть числом больше 0'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: config.MAX_PAGE_SIZE })
    .withMessage(`Лимит должен быть от 1 до ${config.MAX_PAGE_SIZE}`),
  
  query('status')
    .optional()
    .isIn(config.ORDER_STATUSES)
    .withMessage(`Статус должен быть одним из: ${config.ORDER_STATUSES.join(', ')}`),
  
  query('pvzId')
    .optional()
    .isInt().withMessage('ID ПВЗ должно быть числом'),
];
