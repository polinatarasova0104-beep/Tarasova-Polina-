const db = require("../db/db");
const AppError = require("../utils/AppError");

/**
 * Получение списка заказов с пагинацией и фильтрацией
 * @param {Object} options
 * @param {number} options.page
 * @param {number} options.limit
 * @param {string|null} options.status
 * @param {number|null} options.pvzId
 * @returns {Array}
 */
exports.getAll = ({ page = 1, limit = 10, status = null, pvzId = null }) => {
  const offset = (page - 1) * limit;

  let query = `
    SELECT o.*, c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
    FROM orders o
    JOIN customers c ON o.customerId = c.id
    JOIN pvz p ON o.pvzId = p.id
  `;

  const conditions = [];
  const params = [];

  if (status) {
    conditions.push("o.status = ?");
    params.push(status);
  }

  if (pvzId) {
    conditions.push("o.pvzId = ?");
    params.push(pvzId);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += " ORDER BY o.createdAt DESC LIMIT ? OFFSET ?";
  params.push(limit, offset);

  const stmt = db.prepare(query);
  const orders = stmt.all(...params);

  // Для каждого заказа получаем список товаров
  orders.forEach(order => {
    const items = db
      .prepare(`
        SELECT productName, quantity, price
        FROM order_items
        WHERE orderId = ?
      `)
      .all(order.id);
    order.items = items;
  });

  return orders;
};

/**
 * Получение заказа по ID
 * @param {number|string} id
 * @returns {Object|null}
 */
exports.getById = (id) => {
  const order = db
    .prepare(`
      SELECT o.*, c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
      FROM orders o
      JOIN customers c ON o.customerId = c.id
      JOIN pvz p ON o.pvzId = p.id
      WHERE o.id = ?
    `)
    .get(id);

  if (!order) return null;

  const items = db
    .prepare(`
      SELECT productName, quantity, price
      FROM order_items
      WHERE orderId = ?
    `)
    .all(id);

  return { ...order, items };
};

/**
 * Создание нового заказа
 * @param {Object} data
 * @returns {Object}
 */
exports.create = (data) => {
  const { customerId, pvzId, status = 'new', items } = data;

  // Проверяем существование клиента
  const customer = db
    .prepare("SELECT id FROM customers WHERE id = ?")
    .get(customerId);
  
  if (!customer) {
    throw new AppError("Клиент не найден", 404);
  }

  // Проверяем существование ПВЗ
  const pvz = db
    .prepare("SELECT id FROM pvz WHERE id = ?")
    .get(pvzId);
  
  if (!pvz) {
    throw new AppError("Пункт выдачи не найден", 404);
  }

  // Вычисляем общую сумму заказа
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Используем транзакцию для создания заказа и товаров
  const transaction = db.transaction(() => {
    // Вставляем заказ
    const insertOrder = db.prepare(`
      INSERT INTO orders (customerId, pvzId, status, totalPrice)
      VALUES (?, ?, ?, ?)
    `);
    
    const orderInfo = insertOrder.run(customerId, pvzId, status, totalPrice);
    const orderId = orderInfo.lastInsertRowid;

    // Вставляем товары
    const insertItem = db.prepare(`
      INSERT INTO order_items (orderId, productName, quantity, price)
      VALUES (?, ?, ?, ?)
    `);

    items.forEach(item => {
      insertItem.run(orderId, item.productName, item.quantity, item.price);
    });

    return orderId;
  });

  const orderId = transaction();

  return exports.getById(orderId);
};

/**
 * Обновление заказа
 * @param {number} id
 * @param {Object} data
 * @returns {Object}
 */
exports.update = (id, data) => {
  const { status, pvzId } = data;

  const updates = [];
  const params = [];

  if (status) {
    updates.push("status = ?");
    params.push(status);
  }

  if (pvzId) {
    // Проверяем существование ПВЗ
    const pvz = db
      .prepare("SELECT id FROM pvz WHERE id = ?")
      .get(pvzId);
    
    if (!pvz) {
      throw new AppError("Пункт выдачи не найден", 404);
    }

    updates.push("pvzId = ?");
    params.push(pvzId);
  }

  if (!updates.length) {
    throw new AppError("Не указаны поля для обновления", 400);
  }

  params.push(id);

  const stmt = db.prepare(`
    UPDATE orders
    SET ${updates.join(", ")}
    WHERE id = ?
  `);

  const info = stmt.run(...params);

  if (info.changes === 0) {
    throw new AppError("Заказ не найден", 404);
  }

  return exports.getById(id);
};

/**
 * Удаление заказа
 * @param {number} id
 */
exports.delete = (id) => {
  const order = db
    .prepare("SELECT status FROM orders WHERE id = ?")
    .get(id);
  
  if (!order) {
    throw new AppError("Заказ не найден", 404);
  }

  // Можно удалять только заказы со статусом new или canceled
  if (!["new", "canceled"].includes(order.status)) {
    throw new AppError(
      'Можно удалять только заказы со статусом "new" или "canceled"',
      409
    );
  }

  db.prepare("DELETE FROM orders WHERE id = ?").run(id);
};

/**
 * Получение статистики по заказам
 * @returns {Object}
 */
exports.getStats = () => {
  const ordersByStatus = db
    .prepare(`
      SELECT status, COUNT(*) as count
      FROM orders
      GROUP BY status
    `)
    .all()
    .reduce((acc, row) => ({ ...acc, [row.status]: row.count }), {});

  const totalOrders = db
    .prepare("SELECT COUNT(*) as count FROM orders")
    .get().count;

  const totalRevenue = db
    .prepare("SELECT SUM(totalPrice) as sum FROM orders")
    .get().sum || 0;

  const ordersByPvz = db
    .prepare(`
      SELECT p.id as pvzId, p.city, p.address, COUNT(o.id) as orderCount, SUM(o.totalPrice) as revenue
      FROM pvz p
      LEFT JOIN orders o ON p.id = o.pvzId
      GROUP BY p.id
    `)
    .all();

  const clientsWithOrders = db
    .prepare("SELECT COUNT(DISTINCT customerId) as count FROM orders")
    .get().count;

  return {
    ordersByStatus,
    totalOrders,
    totalRevenue,
    ordersByPvz,
    clientsWithOrders
  };
};