const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Service = sequelize.define('Service', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  original_price: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  description: {
    type: DataTypes.STRING(500),
    defaultValue: '',
  },
  category: {
    type: DataTypes.STRING(50),
    defaultValue: '',
  },
  image_url: {
    type: DataTypes.STRING(512),
    defaultValue: '',
  },
}, {
  tableName: 'services',
  timestamps: true,
  underscored: true,
});

module.exports = Service;
