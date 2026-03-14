const express = require('express');
const { Address } = require('../models');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// 获取用户地址列表
/**
 * @swagger
 * /api/address/list:
 *   get:
 *     tags: [Address]
 *     summary: 获取当前用户地址列表
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 获取成功
 */
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const addresses = await Address.findAll({
      where: { user_id: req.userId },
      order: [['is_default', 'DESC'], ['created_at', 'DESC']],
    });
    res.json({ code: 200, data: addresses });
  } catch (err) {
    console.error('获取地址列表失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 新增地址
/**
 * @swagger
 * /api/address/create:
 *   post:
 *     tags: [Address]
 *     summary: 新增地址
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAddressRequest'
 *     responses:
 *       200:
 *         description: 新增成功
 */
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { contact_name, phone, province, city, detail_address, is_default } = req.body;
    if (!contact_name || !phone || !detail_address) {
      return res.json({ code: 400, message: '请填写完整地址信息' });
    }

    if (is_default) {
      await Address.update({ is_default: false }, { where: { user_id: req.userId } });
    }

    const address = await Address.create({
      user_id: req.userId,
      contact_name,
      phone,
      province: province || '',
      city: city || '',
      detail_address,
      is_default: !!is_default,
    });

    res.json({ code: 200, data: address, message: '添加成功' });
  } catch (err) {
    console.error('新增地址失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 更新地址
/**
 * @swagger
 * /api/address/update:
 *   put:
 *     tags: [Address]
 *     summary: 更新地址
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateAddressRequest'
 *     responses:
 *       200:
 *         description: 更新成功
 */
router.put('/update', authMiddleware, async (req, res) => {
  try {
    const { id, contact_name, phone, province, city, detail_address, is_default } = req.body;
    const address = await Address.findOne({ where: { id, user_id: req.userId } });
    if (!address) {
      return res.json({ code: 404, message: '地址不存在' });
    }

    if (is_default) {
      await Address.update({ is_default: false }, { where: { user_id: req.userId } });
    }

    await address.update({ contact_name, phone, province, city, detail_address, is_default: !!is_default });
    res.json({ code: 200, data: address, message: '更新成功' });
  } catch (err) {
    console.error('更新地址失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 删除地址
/**
 * @swagger
 * /api/address/delete:
 *   delete:
 *     tags: [Address]
 *     summary: 删除地址
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DeleteAddressRequest'
 *     responses:
 *       200:
 *         description: 删除成功
 */
router.delete('/delete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body;
    const result = await Address.destroy({ where: { id, user_id: req.userId } });
    if (result === 0) {
      return res.json({ code: 404, message: '地址不存在' });
    }
    res.json({ code: 200, message: '删除成功' });
  } catch (err) {
    console.error('删除地址失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

module.exports = router;
