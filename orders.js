const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');
const { createOrder, updateOrder, getAllOrdersQuery } = require('../validators/order');

// Получить все заказы (с пагинацией и фильтрами)
router.get("/", getAllOrdersQuery, orderController.getAllOrders);

// Получить заказ по ID
router.get("/:id", orderController.getOrderById);

// Создать новый заказ (требуется авторизация)
router.post("/", auth, createOrder, orderController.createOrder);

// Обновить заказ (требуется авторизация)
router.put("/:id", auth, updateOrder, orderController.updateOrder);

// Удалить заказ (требуется авторизация)
router.delete("/:id", auth, orderController.deleteOrder);

module.exports = router;