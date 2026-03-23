module.exports = {
    // Настройки порта
    PORT: process.env.PORT || 3000,

    // Настройки пагинации
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 20,

    // Допустимые статусы заказов
    ORDER_STATUSES: ['new', 'processing', 'ready_for_pickup', 'completed', 'canceled'],

    // Префикс API
    API_PREFIX: '/api',

    // Данные администратора для базовой аутентификации
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD: 'password',

    // Регулярное выражение для проверки телефона в формате +7(XXX)XXX-XX-XX
    PHONE_REGEX: /^\+7\(\d{3}\)\d{3}-\d{2}-\d{2}$/,

    // Минимальная и максимальная длина имени
    MIN_NAME_LENGTH: 3,
    MAX_NAME_LENGTH: 50,

    // Время жизни кэша статистики (в миллисекундах) - 1 минута
    STATS_CACHE_TTL: 60000
};