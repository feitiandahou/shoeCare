const User = require('./User');
const Service = require('./Service');
const Order = require('./Order');
const Address = require('./Address');

// 关联关系
User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Address, { foreignKey: 'user_id' });
Address.belongsTo(User, { foreignKey: 'user_id' });

Service.hasMany(Order, { foreignKey: 'service_id' });
Order.belongsTo(Service, { foreignKey: 'service_id' });

Address.hasMany(Order, { foreignKey: 'address_id' });
Order.belongsTo(Address, { foreignKey: 'address_id' });

module.exports = { User, Service, Order, Address };
