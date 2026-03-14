const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_sn: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  address_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '0:待支付 1:待取鞋 2:洗护中 3:待送回 4:已完成',
  },
  total_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  shoe_type: {
    type: DataTypes.STRING(50),
    defaultValue: '',
  },
  brand: {
    type: DataTypes.STRING(50),
    defaultValue: '',
  },
  images: {
    type: DataTypes.TEXT,
    defaultValue: '[]',
    get() {
      const raw = this.getDataValue('images');
      try { return JSON.parse(raw); } catch { return []; }
    },
    set(val) {
      this.setDataValue('images', JSON.stringify(val));
    },
  },
  pickup_time: {
    type: DataTypes.STRING(100),
    defaultValue: '',
  },
  remark: {
    type: DataTypes.STRING(500),
    defaultValue: '',
  },
}, {
  tableName: 'orders',
  timestamps: true,
  underscored: true,
});

module.exports = Order;
