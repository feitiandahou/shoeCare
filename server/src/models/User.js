const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  openid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    unique: true,
  },
  nickname: {
    type: DataTypes.STRING(64),
    defaultValue: '微信用户',
  },
  avatar_url: {
    type: DataTypes.STRING(512),
    defaultValue: '',
  },
  phone: {
    type: DataTypes.STRING(20),
    defaultValue: '',
  },
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true,
});

module.exports = User;
