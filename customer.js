const { body, param } = require('express-validator');
const config = require('../config');

exports.createCustomer = [
  body('name')
    .isString().withMessage('Имя должно быть строкой')
    .isLength({ min: config.MIN_NAME_LENGTH, max: config.MAX_NAME_LENGTH })
    .withMessage(`Имя должно быть от ${config.MIN_NAME_LENGTH} до ${config.MAX_NAME_LENGTH} символов`),
  
  body('email')
    .isEmail().withMessage('Некорректный email')
    .normalizeEmail(),
  
  body('phone')
    .matches(config.PHONE_REGEX)
    .withMessage('Телефон должен быть в формате +7(XXX)XXX-XX-XX'),
];

exports.updateCustomer = [
  param('id')
    .isInt().withMessage('ID должен быть числом'),
  
  body('name')
    .optional()
    .isString().withMessage('Имя должно быть строкой')
    .isLength({ min: config.MIN_NAME_LENGTH, max: config.MAX_NAME_LENGTH })
    .withMessage(`Имя должно быть от ${config.MIN_NAME_LENGTH} до ${config.MAX_NAME_LENGTH} символов`),
  
  body('email')
    .optional()
    .isEmail().withMessage('Некорректный email')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .matches(config.PHONE_REGEX)
    .withMessage('Телефон должен быть в формате +7(XXX)XXX-XX-XX'),
];