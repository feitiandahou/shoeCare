# ShoeCare Server 第三方接口文档

## 1. 接口概览

- 服务类型: Node.js + Express REST API
- 默认端口: `3000`
- 基础地址: `http://localhost:3000`
- 数据格式: `application/json`
- 鉴权方式: `Authorization: Bearer <token>`

当前后端主要服务于洗鞋店小程序，提供 4 组业务接口:

- 用户接口: 登录、查询当前用户信息
- 地址接口: 地址列表、新增、更新、删除
- 服务接口: 查询服务项目、按分类筛选
- 订单接口: 创建订单、查询列表、查询详情、更新状态

Swagger UI 访问地址:

- `http://localhost:3000/api-docs`
- `http://localhost:3000/api-docs.json`

说明:

- 页面由 `swagger-ui-express` 提供
- OpenAPI 规范由服务启动时自动生成
- `api-docs.json` 可直接导入 Postman、Apifox 或其他网关工具

## 2. 服务端结构说明

`server/src` 目录可以按职责拆成 5 层:

- `app.js`: 应用入口。负责加载中间件、注册路由、检查数据库连接、启动 HTTP 服务。
- `config/database.js`: Sequelize 数据库连接配置，读取 `.env` 中的 MySQL 参数。
- `middleware/auth.js`: JWT 鉴权中间件，从请求头中解析 Bearer Token，并把 `userId` 挂到请求对象上。
- `models/`: 数据模型层，定义 `User`、`Service`、`Order`、`Address` 四张表，以及它们的关联关系。
- `routes/`: 接口层，按业务域拆分成 `user`、`address`、`service`、`order` 四套路由。

调用链路很直接:

1. 客户端请求进入 `app.js`
2. 请求被分发到对应 `routes/*`
3. 需要登录的接口先经过 `auth` 中间件
4. 路由通过 `models/*` 读写 MySQL
5. 最终统一返回 JSON

## 3. 环境变量

服务运行依赖以下环境变量:

- `DB_HOST`: MySQL 主机地址
- `DB_PORT`: MySQL 端口
- `DB_NAME`: 数据库名
- `DB_USER`: 数据库用户名
- `DB_PASSWORD`: 数据库密码
- `JWT_SECRET`: JWT 签名密钥
- `PORT`: 服务端口，可选，默认 `3000`

## 4. 通用约定

### 4.1 请求头

无鉴权接口无需附带 Token。

有鉴权接口需携带:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

### 4.2 通用返回格式

成功:

```json
{
  "code": 200,
  "data": {},
  "message": "success"
}
```

失败:

```json
{
  "code": 400,
  "message": "错误信息"
}
```

说明:

- `code` 是业务状态码，不完全等同于 HTTP 状态码。
- 服务端在参数异常、资源不存在时，很多接口仍返回 HTTP 200，仅在服务异常或未登录时返回 4xx/5xx。
- 第三方接入时应优先判断响应体里的 `code` 字段。

### 4.3 常用业务状态码

- `200`: 成功
- `400`: 请求参数不完整或不合法
- `401`: 未登录或 Token 失效
- `404`: 资源不存在
- `500`: 服务器内部错误

## 5. 鉴权说明

### 5.1 登录机制

当前实现是开发态模拟登录:

- 客户端传入 `code`
- 服务端直接把 `code` 当作 `openid`
- 若用户不存在则自动创建用户
- 成功后返回 JWT Token

注意:

- 当前代码 **没有真正调用微信 `jscode2session`**。
- 如果需要对接真实微信体系，应把登录逻辑改成调用微信接口换取真实 `openid` / `session_key`。

### 5.2 Token 有效期

- 有效期: `30d`

## 6. 数据模型摘要

### 6.1 User

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | 用户 ID |
| openid | string | 微信唯一标识，当前由 `code` 模拟 |
| nickname | string | 昵称 |
| avatar_url | string | 头像地址 |
| phone | string | 手机号 |
| created_at | datetime | 创建时间 |
| updated_at | datetime | 更新时间 |

### 6.2 Service

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | 服务 ID |
| name | string | 服务名称 |
| price | decimal | 当前价格 |
| original_price | decimal | 原价 |
| description | string | 服务说明 |
| category | string | 服务分类 |
| image_url | string | 图片地址 |

### 6.3 Address

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | 地址 ID |
| user_id | integer | 所属用户 |
| contact_name | string | 联系人 |
| phone | string | 联系电话 |
| province | string | 省 |
| city | string | 市 |
| detail_address | string | 详细地址 |
| is_default | boolean | 是否默认地址 |

### 6.4 Order

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | 订单 ID |
| order_sn | string | 订单编号，格式为 `SCyyyyMMddHHmmssxxxx` |
| user_id | integer | 用户 ID |
| service_id | integer | 服务 ID |
| address_id | integer | 地址 ID |
| status | tinyint | 订单状态 |
| total_price | decimal | 订单金额 |
| shoe_type | string | 鞋型 |
| brand | string | 品牌 |
| images | array | 图片数组，数据库中以 JSON 字符串存储 |
| pickup_time | string | 取件时间 |
| remark | string | 备注 |

订单状态定义:

- `0`: 待支付
- `1`: 待取鞋
- `2`: 洗护中
- `3`: 待送回
- `4`: 已完成

## 7. 接口明细

## 7.1 健康检查

### GET /api/health

说明: 服务健康检查接口，无需鉴权。

响应示例:

```json
{
  "code": 200,
  "message": "ok"
}
```

## 7.2 用户接口

### POST /api/user/login

说明: 登录或注册用户。

请求参数:

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| code | 是 | string | 登录凭证，当前直接映射为 `openid` |
| nickname | 否 | string | 用户昵称 |
| avatar_url | 否 | string | 用户头像 |

请求示例:

```json
{
  "code": "mock-wechat-code-001",
  "nickname": "张三",
  "avatar_url": "https://example.com/avatar.png"
}
```

响应示例:

```json
{
  "code": 200,
  "data": {
    "token": "jwt-token",
    "userInfo": {
      "id": 1,
      "openid": "mock-wechat-code-001",
      "nickname": "张三",
      "avatar_url": "https://example.com/avatar.png",
      "phone": "",
      "created_at": "2026-03-14T08:00:00.000Z",
      "updated_at": "2026-03-14T08:00:00.000Z"
    }
  },
  "message": "登录成功"
}
```

### GET /api/user/info

说明: 获取当前登录用户信息。

鉴权: 需要

响应示例:

```json
{
  "code": 200,
  "data": {
    "id": 1,
    "openid": "mock-wechat-code-001",
    "nickname": "张三",
    "avatar_url": "https://example.com/avatar.png",
    "phone": "",
    "created_at": "2026-03-14T08:00:00.000Z",
    "updated_at": "2026-03-14T08:00:00.000Z"
  }
}
```

## 7.3 服务接口

### GET /api/services

说明: 获取全部服务项目，按分类和 ID 排序。

鉴权: 不需要

响应示例:

```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "name": "运动鞋精洗",
      "price": "39.90",
      "original_price": "59.90",
      "description": "深层清洁，去污去渍，焕然一新",
      "category": "运动鞋",
      "image_url": "/images/service_sport.png",
      "created_at": "2026-03-14T08:00:00.000Z",
      "updated_at": "2026-03-14T08:00:00.000Z"
    }
  ]
}
```

### GET /api/services/category/:category

说明: 根据服务分类筛选服务项目。

鉴权: 不需要

路径参数:

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| category | string | 服务分类，例如 `运动鞋`、`皮鞋`、`靴子`、`全能洗护` |

示例:

```http
GET /api/services/category/运动鞋
```

## 7.4 地址接口

### GET /api/address/list

说明: 获取当前用户的地址列表，默认地址优先返回。

鉴权: 需要

响应示例:

```json
{
  "code": 200,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "contact_name": "张三",
      "phone": "13800000000",
      "province": "上海市",
      "city": "上海市",
      "detail_address": "浦东新区世纪大道100号",
      "is_default": true,
      "created_at": "2026-03-14T08:00:00.000Z",
      "updated_at": "2026-03-14T08:00:00.000Z"
    }
  ]
}
```

### POST /api/address/create

说明: 新增地址。如果 `is_default=true`，系统会先把该用户已有地址全部取消默认。

鉴权: 需要

请求参数:

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| contact_name | 是 | string | 联系人 |
| phone | 是 | string | 手机号 |
| province | 否 | string | 省 |
| city | 否 | string | 市 |
| detail_address | 是 | string | 详细地址 |
| is_default | 否 | boolean | 是否默认地址 |

请求示例:

```json
{
  "contact_name": "张三",
  "phone": "13800000000",
  "province": "上海市",
  "city": "上海市",
  "detail_address": "浦东新区世纪大道100号",
  "is_default": true
}
```

### PUT /api/address/update

说明: 更新地址，仅允许修改当前登录用户自己的地址。

鉴权: 需要

请求参数:

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| id | 是 | integer | 地址 ID |
| contact_name | 否 | string | 联系人 |
| phone | 否 | string | 手机号 |
| province | 否 | string | 省 |
| city | 否 | string | 市 |
| detail_address | 否 | string | 详细地址 |
| is_default | 否 | boolean | 是否默认地址 |

说明:

- 当前实现不会逐字段校验空值，调用方应自行确保传入的是完整有效数据。

### DELETE /api/address/delete

说明: 删除地址，仅允许删除当前登录用户自己的地址。

鉴权: 需要

请求参数:

```json
{
  "id": 1
}
```

## 7.5 订单接口

### POST /api/order/create

说明: 创建订单。

鉴权: 需要

请求参数:

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| service_id | 是 | integer | 服务 ID |
| address_id | 是 | integer | 地址 ID |
| shoe_type | 否 | string | 鞋型 |
| brand | 否 | string | 品牌 |
| images | 否 | array | 图片数组 |
| pickup_time | 否 | string | 预约取件时间 |
| remark | 否 | string | 备注 |

业务规则:

- `service_id` 必须存在于服务表中
- `address_id` 必须属于当前登录用户
- `total_price` 会直接取所选服务的 `price`
- 新建订单状态固定为 `0`

请求示例:

```json
{
  "service_id": 1,
  "address_id": 1,
  "shoe_type": "运动鞋",
  "brand": "Nike",
  "images": [
    "https://example.com/1.jpg",
    "https://example.com/2.jpg"
  ],
  "pickup_time": "2026-03-15 10:00-12:00",
  "remark": "白边重点清洗"
}
```

### GET /api/order/list

说明: 获取当前用户订单列表。

鉴权: 需要

查询参数:

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| status | 否 | integer | 按订单状态筛选 |

示例:

```http
GET /api/order/list?status=2
```

返回数据会联表附带:

- `Service`: `name`、`image_url`、`category`
- `Address`: `contact_name`、`phone`、`detail_address`

### GET /api/order/detail/:id

说明: 获取订单详情，仅允许查看当前登录用户自己的订单。

鉴权: 需要

路径参数:

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | 订单 ID |

返回数据会联表包含完整 `Service` 和 `Address` 信息。

### PUT /api/order/update-status

说明: 更新订单状态，仅允许修改当前登录用户自己的订单。

鉴权: 需要

请求参数:

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| id | 是 | integer | 订单 ID |
| status | 是 | integer | 新状态值 |

注意:

- 当前实现没有限制状态流转顺序。
- 也没有限制哪些角色可以更新状态，因此第三方接入时应由业务侧自行约束调用权限。

请求示例:

```json
{
  "id": 1,
  "status": 2
}
```

## 8. 对接建议

- 第三方系统应统一封装 Token 注入和 `code` 字段判断逻辑。
- 如果用于正式生产环境，建议优先补齐真实微信登录、参数校验、接口权限分级、分页和 OpenAPI/Swagger 文档。
- 当前接口是面向小程序内部业务设计的，若对外开放，建议额外增加签名机制、调用方标识和访问频控。
