const db = require("../db/db");
const AppError = require("../utils/AppError");

/**
 * @param {Object} options
 * @param {number} options.page
 * @param {number} options.limit
 * @param {string|null} options.email
 * @returns {Array}
 */
exports.getAll = ({ page = 1, limit = 10, email = null }) => {
  const offset = (page - 1) * limit;

  let query = `
    SELECT id, name, email, phone, registeredAt
    FROM customers
  `;

  const params = [];

  if (email) {
    query += ` WHERE email = ?`;
    params.push(email.trim());
  }

  query += ` ORDER BY registeredAt DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const stmt = db.prepare(query);
  return stmt.all(...params);
};

/**
 * @param {number|string} id
 * @returns {Object|null}
 */
exports.getById = (id) => {
  const stmt = db.prepare(`
    SELECT id, name, email, phone, registeredAt
    FROM customers
    WHERE id = ?
  `);
  return stmt.get(id);
};

/**
 * @param {Object} data
 * @param {string} data.name
 * @param {string} data.email
 * @param {string} data.phone
 * @returns {Object}
 * @throws AppError if email already exists
 */
exports.create = (data) => {
  const { name, email, phone } = data;

  // Проверка на существующий email
  const existing = db
    .prepare("SELECT id FROM customers WHERE email = ?")
    .get(email);
  
  if (existing) {
    throw new AppError("Клиент с таким email уже существует", 400);
  }

  // Вставка нового клиента
  const insertStmt = db.prepare(
    "INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)"
  );
  const info = insertStmt.run(name, email, phone);

  // Получение созданного клиента
  const newCustomer = db
    .prepare(`
      SELECT id, name, email, phone, registeredAt
      FROM customers
      WHERE id = ?
    `)
    .get(info.lastInsertRowid);

  return newCustomer;
};

/**
 * @param {number} id
 * @param {Object} data
 * @returns {Object}
 * @throws AppError
 */
exports.update = (id, data) => {
  const { name, email, phone } = data;

  const updates = [];
  const params = [];

  if (name) {
    updates.push("name = ?");
    params.push(name);
  }

  if (email) {
    // Проверка, что email не используется другим клиентом
    const existing = db
      .prepare("SELECT id FROM customers WHERE email = ? AND id != ?")
      .get(email, id);
    
    if (existing) {
      throw new AppError("Клиент с таким email уже существует", 400);
    }
    
    updates.push("email = ?");
    params.push(email);
  }

  if (phone) {
    updates.push("phone = ?");
    params.push(phone);
  }

  if (!updates.length) {
    throw new AppError("Не указаны поля для обновления", 400);
  }

  params.push(id);

  const stmt = db.prepare(`
    UPDATE customers
    SET ${updates.join(", ")}
    WHERE id = ?
  `);

  const info = stmt.run(...params);

  if (info.changes === 0) {
    throw new AppError("Клиент не найден", 404);
  }

  return exports.getById(id);
};

/**
 * @param {number} id
 * @throws AppError
 */
exports.delete = (id) => {
  // Проверяем, существует ли клиент
  const customer = db
    .prepare("SELECT id FROM customers WHERE id = ?")
    .get(id);
  
  if (!customer) {
    throw new AppError("Клиент не найден", 404);
  }

  // Проверяем, есть ли у клиента заказы
  const orders = db
    .prepare("SELECT id FROM orders WHERE customerId = ?")
    .get(id);
  
  if (orders) {
    throw new AppError("Нельзя удалить клиента с активными заказами", 409);
  }

  // Удаляем клиента
  db.prepare("DELETE FROM customers WHERE id = ?").run(id);
};