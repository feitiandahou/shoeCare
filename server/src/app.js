const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const sequelize = require('./config/database');
const swaggerSpec = require('./swagger');
const userRoutes = require('./routes/user');
const addressRoutes = require('./routes/address');
const serviceRoutes = require('./routes/service');
const orderRoutes = require('./routes/order');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 路由
app.use('/api/user', userRoutes);
app.use('/api/address', addressRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/order', orderRoutes);

// 健康检查
/**
 * @swagger
 * /api/health:
 *   get:
 *     tags: [Health]
 *     summary: 健康检查
 *     description: 用于确认服务是否正常运行。
 *     responses:
 *       200:
 *         description: 服务正常
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessMessage'
 */
app.get('/api/health', (_req, res) => {
  res.json({ code: 200, message: 'ok' });
});

// 启动服务
async function start() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');
    await sequelize.sync({ alter: true });
    console.log('数据库表同步完成');

    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('启动失败:', err);
    process.exit(1);
  }
}

start();
