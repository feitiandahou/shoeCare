const express = require('express');
const { Order, Service, Address } = require('../models');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// 生成订单编号
function generateOrderSn() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  return `SC${y}${m}${d}${h}${min}${s}${rand}`;
}

// 创建订单
/**
 * @swagger
 * /api/order/create:
 *   post:
 *     tags: [Order]
 *     summary: 创建订单
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderRequest'
 *     responses:
 *       200:
 *         description: 创建成功
 */
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { service_id, address_id, shoe_type, brand, images, pickup_time, remark } = req.body;

    if (!service_id || !address_id) {
      return res.json({ code: 400, message: '缺少必要参数' });
    }

    const service = await Service.findByPk(service_id);
    if (!service) {
      return res.json({ code: 404, message: '服务不存在' });
    }

    const address = await Address.findOne({ where: { id: address_id, user_id: req.userId } });
    if (!address) {
      return res.json({ code: 404, message: '地址不存在' });
    }

    const order = await Order.create({
      order_sn: generateOrderSn(),
      user_id: req.userId,
      service_id,
      address_id,
      total_price: service.price,
      shoe_type: shoe_type || '',
      brand: brand || '',
      images: images || [],
      pickup_time: pickup_time || '',
      remark: remark || '',
      status: 0,
    });

    res.json({ code: 200, data: order, message: '下单成功' });
  } catch (err) {
    console.error('创建订单失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 获取订单列表
/**
 * @swagger
 * /api/order/list:
 *   get:
 *     tags: [Order]
 *     summary: 获取订单列表
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: integer
 *         description: 按状态筛选订单
 *     responses:
 *       200:
 *         description: 获取成功
 */
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const where = { user_id: req.userId };
    if (status !== undefined && status !== '') {
      where.status = Number(status);
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: Service, attributes: ['name', 'image_url', 'category'] },
        { model: Address, attributes: ['contact_name', 'phone', 'detail_address'] },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({ code: 200, data: orders });
  } catch (err) {
    console.error('获取订单列表失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 获取订单详情
/**
 * @swagger
 * /api/order/detail/{id}:
 *   get:
 *     tags: [Order]
 *     summary: 获取订单详情
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: 订单 ID
 *     responses:
 *       200:
 *         description: 获取成功
 */
router.get('/detail/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId },
      include: [
        { model: Service },
        { model: Address },
      ],
    });
    if (!order) {
      return res.json({ code: 404, message: '订单不存在' });
    }
    res.json({ code: 200, data: order });
  } catch (err) {
    console.error('获取订单详情失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 更新订单状态
/**
 * @swagger
 * /api/order/update-status:
 *   put:
 *     tags: [Order]
 *     summary: 更新订单状态
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOrderStatusRequest'
 *     responses:
 *       200:
 *         description: 更新成功
 */
router.put('/update-status', authMiddleware, async (req, res) => {
  try {
    const { id, status } = req.body;
    const order = await Order.findOne({ where: { id, user_id: req.userId } });
    if (!order) {
      return res.json({ code: 404, message: '订单不存在' });
    }
    await order.update({ status });
    res.json({ code: 200, data: order, message: '更新成功' });
  } catch (err) {
    console.error('更新订单状态失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

module.exports = router;
