const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const specs = require("./swagger");
const config = require("./config");
const customerRouter = require("./routes/customers");
const orderRouter = require("./routes/orders");
const pvzRouter = require("./routes/pvz");
const statsRouter = require("./routes/stats");


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Логирование запросов
app.use((req, res, next) => {
  const time = new Date().toISOString();
  console.log(`[${time}] ${req.method} ${req.url} - IP: ${req.ip}`);
  next();
});

// Swagger документация
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(specs, {
    explorer: true,
    swaggerOptions: {
      persistAuthorization: true,
    },
    customSiteTitle: "Магазин техники API Docs",
  })
);

// Корневой маршрут
app.get("/", (req, res) => {
  res.json({
    message: "Добро пожаловать в API магазина техники!",
    docs: "/api-docs - интерактивная документация",
  });
});

// Подключение роутеров
app.use("/api/customers", customerRouter);
app.use("/api/orders", orderRouter);
app.use("/api/pvz", pvzRouter);
app.use("/api/stats", statsRouter);

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error("Ошибка:", err.message);
  console.error(err.stack);
  
  const status = err.statusCode || 500;
  const message = err.message || "Внутренняя ошибка сервера";
  
  res.status(status).json({
    error: message,
    status: err.status || 'error'
  });
});

// Запуск сервера
const PORT = config.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`Документация: http://localhost:${PORT}/api-docs`);
});