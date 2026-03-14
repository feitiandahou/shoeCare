// index.ts
import { request } from '../../utils/util'

Page({
  data: {
    banners: [
      { id: 1, image: '/images/banner1.png', title: '新人首单 9.9 元' },
      { id: 2, image: '/images/banner2.png', title: '会员日全场8折' },
      { id: 3, image: '/images/banner3.png', title: '奢护服务上线' },
    ],
    categories: [
      { id: 1, name: '运动鞋', icon: '/images/cat_sport.png', category: '运动鞋' },
      { id: 2, name: '皮鞋奢护', icon: '/images/cat_leather.png', category: '皮鞋' },
      { id: 3, name: '靴子类', icon: '/images/cat_boot.png', category: '靴子' },
      { id: 4, name: '全能洗护', icon: '/images/cat_all.png', category: '全能洗护' },
    ],
    services: [] as any[],
    searchValue: '',
  },

  onLoad() {
    this.loadServices()
  },

  onPullDownRefresh() {
    this.loadServices()
    wx.stopPullDownRefresh()
  },

  async loadServices() {
    try {
      const data = await request({ url: '/api/services', showLoading: false })
      this.setData({ services: data || [] })
    } catch (_e) {
      // 接口不可用时使用本地默认数据
      this.setData({
        services: [
          { id: 1, name: '运动鞋精洗', price: '39.90', original_price: '59.90', description: '深层清洁，去污去渍，焕然一新', category: '运动鞋', image_url: '/images/service_sport.png' },
          { id: 2, name: '皮鞋奢护清洗', price: '59.90', original_price: '89.90', description: '专业皮革清洁与滋养', category: '皮鞋', image_url: '/images/service_leather.png' },
          { id: 3, name: '靴子深度清洗', price: '59.90', original_price: '79.90', description: '高帮靴专属清洗方案', category: '靴子', image_url: '/images/service_boot.png' },
          { id: 4, name: '全能洗护套餐', price: '49.90', original_price: '79.90', description: '适用所有鞋型，清洗+消毒+除臭', category: '全能洗护', image_url: '/images/service_all.png' },
        ],
      })
    }
  },

  onSearchInput(e: any) {
    this.setData({ searchValue: e.detail.value })
  },

  onCategoryTap(e: any) {
    const { category } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/order-booking/order-booking?category=${category}` })
  },

  onServiceTap(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/order-booking/order-booking?serviceId=${id}` })
  },

  onOrderTap(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/order-booking/order-booking?serviceId=${id}` })
  },
})
