const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// 微信登录
/**
 * @swagger
 * /api/user/login:
 *   post:
 *     tags: [User]
 *     summary: 登录或注册用户
 *     description: 当前为开发态模拟登录，直接使用请求体中的 code 作为 openid。
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: 登录成功
 *       400:
 *         description: 参数缺失
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/login', async (req, res) => {
  try {
    const { code, nickname, avatar_url } = req.body;
    if (!code) {
      return res.json({ code: 400, message: '缺少 code 参数' });
    }

    // 用 code 换取 openid（开发阶段直接使用 code 作为 openid 模拟）
    // 生产环境需调用: https://api.weixin.qq.com/sns/jscode2session
    const openid = code;

    let user = await User.findOne({ where: { openid } });
    if (!user) {
      user = await User.create({
        openid,
        nickname: nickname || '微信用户',
        avatar_url: avatar_url || '',
      });
    } else if (nickname || avatar_url) {
      await user.update({
        ...(nickname ? { nickname } : {}),
        ...(avatar_url ? { avatar_url } : {}),
      });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: '30d',
    });

    res.json({
      code: 200,
      data: { token, userInfo: user },
      message: '登录成功',
    });
  } catch (err) {
    console.error('登录失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 获取用户信息
/**
 * @swagger
 * /api/user/info:
 *   get:
 *     tags: [User]
 *     summary: 获取当前用户信息
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 获取成功
 *       401:
 *         description: 未登录或 token 失效
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/info', authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.json({ code: 404, message: '用户不存在' });
    }
    res.json({ code: 200, data: user });
  } catch (err) {
    console.error('获取用户信息失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

module.exports = router;
