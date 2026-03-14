const express = require('express');
const { Service } = require('../models');
const router = express.Router();

// 获取所有服务
/**
 * @swagger
 * /api/services:
 *   get:
 *     tags: [Service]
 *     summary: 获取全部服务项目
 *     responses:
 *       200:
 *         description: 获取成功
 */
router.get('/', async (_req, res) => {
  try {
    const services = await Service.findAll({ order: [['category', 'ASC'], ['id', 'ASC']] });
    res.json({ code: 200, data: services });
  } catch (err) {
    console.error('获取服务列表失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 根据分类获取服务
/**
 * @swagger
 * /api/services/category/{category}:
 *   get:
 *     tags: [Service]
 *     summary: 按分类获取服务项目
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *         description: 服务分类
 *     responses:
 *       200:
 *         description: 获取成功
 */
router.get('/category/:category', async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { category: req.params.category },
      order: [['id', 'ASC']],
    });
    res.json({ code: 200, data: services });
  } catch (err) {
    console.error('获取分类服务失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

module.exports = router;
