const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const auth = require('../middleware/auth');  // Путь к auth
const { createCustomer, updateCustomer } = require('../validators/customer');  // Путь к валидаторам

// Публичные маршруты (не требуют аутентификации)
router.get("/", customerController.getAllCustomers);
router.get("/:id", customerController.getCustomerById);

// Защищенные маршруты (требуют аутентификацию)
router.post("/", auth, createCustomer, customerController.createCustomer);
router.put("/:id", auth, updateCustomer, customerController.updateCustomer);
router.delete("/:id", auth, customerController.deleteCustomer);

module.exports = router;