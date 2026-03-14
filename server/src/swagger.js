const path = require('path');
const swaggerJSDoc = require('swagger-jsdoc');

const port = process.env.PORT || 3000;

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'ShoeCare Server API',
      version: '1.0.0',
      description: 'ShoeCare 洗鞋店后端接口文档',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Health', description: '健康检查' },
      { name: 'User', description: '用户相关接口' },
      { name: 'Service', description: '服务项目接口' },
      { name: 'Address', description: '地址管理接口' },
      { name: 'Order', description: '订单接口' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            openid: { type: 'string', example: 'mock-wechat-code-001' },
            nickname: { type: 'string', example: '张三' },
            avatar_url: { type: 'string', example: 'https://example.com/avatar.png' },
            phone: { type: 'string', example: '13800000000' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Service: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: '运动鞋精洗' },
            price: { type: 'string', example: '39.90' },
            original_price: { type: 'string', example: '59.90' },
            description: { type: 'string', example: '深层清洁，去污去渍，焕然一新' },
            category: { type: 'string', example: '运动鞋' },
            image_url: { type: 'string', example: '/images/service_sport.png' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Address: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            user_id: { type: 'integer', example: 1 },
            contact_name: { type: 'string', example: '张三' },
            phone: { type: 'string', example: '13800000000' },
            province: { type: 'string', example: '上海市' },
            city: { type: 'string', example: '上海市' },
            detail_address: { type: 'string', example: '浦东新区世纪大道100号' },
            is_default: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            order_sn: { type: 'string', example: 'SC202603141210109999' },
            user_id: { type: 'integer', example: 1 },
            service_id: { type: 'integer', example: 1 },
            address_id: { type: 'integer', example: 1 },
            status: { type: 'integer', example: 0, description: '0待支付 1待取鞋 2洗护中 3待送回 4已完成' },
            total_price: { type: 'string', example: '39.90' },
            shoe_type: { type: 'string', example: '运动鞋' },
            brand: { type: 'string', example: 'Nike' },
            images: {
              type: 'array',
              items: { type: 'string' },
              example: ['https://example.com/1.jpg'],
            },
            pickup_time: { type: 'string', example: '2026-03-15 10:00-12:00' },
            remark: { type: 'string', example: '白边重点清洗' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['code'],
          properties: {
            code: { type: 'string', example: 'mock-wechat-code-001' },
            nickname: { type: 'string', example: '张三' },
            avatar_url: { type: 'string', example: 'https://example.com/avatar.png' },
          },
        },
        CreateAddressRequest: {
          type: 'object',
          required: ['contact_name', 'phone', 'detail_address'],
          properties: {
            contact_name: { type: 'string', example: '张三' },
            phone: { type: 'string', example: '13800000000' },
            province: { type: 'string', example: '上海市' },
            city: { type: 'string', example: '上海市' },
            detail_address: { type: 'string', example: '浦东新区世纪大道100号' },
            is_default: { type: 'boolean', example: true },
          },
        },
        UpdateAddressRequest: {
          allOf: [
            { $ref: '#/components/schemas/CreateAddressRequest' },
            {
              type: 'object',
              required: ['id'],
              properties: {
                id: { type: 'integer', example: 1 },
              },
            },
          ],
        },
        DeleteAddressRequest: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'integer', example: 1 },
          },
        },
        CreateOrderRequest: {
          type: 'object',
          required: ['service_id', 'address_id'],
          properties: {
            service_id: { type: 'integer', example: 1 },
            address_id: { type: 'integer', example: 1 },
            shoe_type: { type: 'string', example: '运动鞋' },
            brand: { type: 'string', example: 'Nike' },
            images: {
              type: 'array',
              items: { type: 'string' },
              example: ['https://example.com/1.jpg', 'https://example.com/2.jpg'],
            },
            pickup_time: { type: 'string', example: '2026-03-15 10:00-12:00' },
            remark: { type: 'string', example: '白边重点清洗' },
          },
        },
        UpdateOrderStatusRequest: {
          type: 'object',
          required: ['id', 'status'],
          properties: {
            id: { type: 'integer', example: 1 },
            status: { type: 'integer', example: 2 },
          },
        },
        SuccessMessage: {
          type: 'object',
          properties: {
            code: { type: 'integer', example: 200 },
            message: { type: 'string', example: 'ok' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            code: { type: 'integer', example: 400 },
            message: { type: 'string', example: '错误信息' },
          },
        },
      },
    },
  },
  apis: [path.join(__dirname, 'app.js'), path.join(__dirname, 'routes/*.js')],
};

module.exports = swaggerJSDoc(options);