require('dotenv').config();
const sequelize = require('./config/database');
const { Service } = require('./models');

const seedServices = [
  { name: '运动鞋精洗', price: 39.90, original_price: 59.90, description: '深层清洁，去污去渍，焕然一新', category: '运动鞋', image_url: '/images/service_sport.png' },
  { name: '运动鞋高级护理', price: 69.90, original_price: 99.90, description: '精洗+补色+防水喷雾全套护理', category: '运动鞋', image_url: '/images/service_sport_pro.png' },
  { name: '皮鞋奢护清洗', price: 59.90, original_price: 89.90, description: '专业皮革清洁与滋养，延长鞋品寿命', category: '皮鞋', image_url: '/images/service_leather.png' },
  { name: '皮鞋高级翻新', price: 99.90, original_price: 149.90, description: '清洗+补色+抛光翻新，恢复出厂光泽', category: '皮鞋', image_url: '/images/service_leather_pro.png' },
  { name: '靴子深度清洗', price: 59.90, original_price: 79.90, description: '高帮靴专属清洗方案，内外兼净', category: '靴子', image_url: '/images/service_boot.png' },
  { name: '靴子奢华护理', price: 89.90, original_price: 129.90, description: '清洗+防霉+保养一站式服务', category: '靴子', image_url: '/images/service_boot_pro.png' },
  { name: '帆布鞋清洗', price: 29.90, original_price: 49.90, description: '温和清洁不伤鞋面，恢复洁白', category: '全能洗护', image_url: '/images/service_canvas.png' },
  { name: '全能洗护套餐', price: 49.90, original_price: 79.90, description: '适用所有鞋型，清洗+消毒+除臭', category: '全能洗护', image_url: '/images/service_all.png' },
];

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    
    const count = await Service.count();
    if (count === 0) {
      await Service.bulkCreate(seedServices);
      console.log('初始服务数据已导入');
    } else {
      console.log('服务数据已存在，跳过导入');
    }
    process.exit(0);
  } catch (err) {
    console.error('Seed 失败:', err);
    process.exit(1);
  }
}

seed();
