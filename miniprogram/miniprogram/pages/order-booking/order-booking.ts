// order-booking.ts
import { request } from '../../utils/util'

Page({
  data: {
    // 地址
    address: null as any,
    // 鞋靴信息
    shoeTypes: ['运动鞋', '帆布鞋', '皮鞋', '靴子', '其他'],
    currentTypeIndex: 0,
    brand: '',
    images: [] as string[],
    maxImages: 3,
    // 服务
    services: [] as any[],
    currentServiceIndex: 0,
    // 取件时间
    pickupTimes: ['今天 14:00-16:00', '今天 16:00-18:00', '明天 09:00-12:00', '明天 14:00-16:00', '明天 16:00-18:00'],
    pickupTimeIndex: -1,
    // 备注
    remark: '',
    // 总价
    totalPrice: '0.00',
    // 来源
    serviceId: 0,
  },

  onLoad(options: any) {
    if (options.serviceId) {
      this.setData({ serviceId: Number(options.serviceId) })
    }
    this.loadServices()
    this.loadDefaultAddress()
  },

  onShow() {
    // 从地址页返回时刷新地址
    const selectedAddress = wx.getStorageSync('selectedAddress')
    if (selectedAddress) {
      this.setData({ address: selectedAddress })
      wx.removeStorageSync('selectedAddress')
    }
  },

  async loadServices() {
    try {
      const data = await request({ url: '/api/services', showLoading: false })
      const services = data || []
      this.setData({ services })

      // 根据传入的 serviceId 定位
      if (this.data.serviceId && services.length) {
        const idx = services.findIndex((s: any) => s.id === this.data.serviceId)
        if (idx >= 0) {
          this.setData({ currentServiceIndex: idx })
        }
      }
      this.calcPrice()
    } catch (_e) {
      this.setData({
        services: [
          { id: 1, name: '运动鞋精洗', price: '39.90' },
          { id: 2, name: '皮鞋奢护清洗', price: '59.90' },
          { id: 3, name: '靴子深度清洗', price: '59.90' },
          { id: 4, name: '全能洗护套餐', price: '49.90' },
        ],
      })
      this.calcPrice()
    }
  },

  async loadDefaultAddress() {
    try {
      const list = await request({ url: '/api/address/list', showLoading: false })
      if (list && list.length > 0) {
        const def = list.find((a: any) => a.is_default) || list[0]
        this.setData({ address: def })
      }
    } catch (_e) {
      // 忽略
    }
  },

  // 选择地址
  onAddressTap() {
    wx.navigateTo({ url: '/pages/address-list/address-list?select=1' })
  },

  // 鞋靴类型
  onTypeTap(e: any) {
    const { index } = e.currentTarget.dataset
    this.setData({ currentTypeIndex: index })
  },

  // 品牌输入
  onBrandInput(e: any) {
    this.setData({ brand: e.detail.value })
  },

  // 照片上传
  onChooseImage() {
    const remain = this.data.maxImages - this.data.images.length
    if (remain <= 0) {
      wx.showToast({ title: '最多上传3张', icon: 'none' })
      return
    }
    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sourceType: ['camera', 'album'],
      success: (res) => {
        const newImages = res.tempFiles.map((f: any) => f.tempFilePath)
        this.setData({ images: [...this.data.images, ...newImages] })
      },
    })
  },

  onDeleteImage(e: any) {
    const { index } = e.currentTarget.dataset
    const images = [...this.data.images]
    images.splice(index, 1)
    this.setData({ images })
  },

  // 服务选择
  onServiceChange(e: any) {
    this.setData({ currentServiceIndex: e.detail.value })
    this.calcPrice()
  },

  // 取件时间
  onPickupTimeChange(e: any) {
    this.setData({ pickupTimeIndex: e.detail.value })
  },

  // 备注
  onRemarkInput(e: any) {
    this.setData({ remark: e.detail.value })
  },

  calcPrice() {
    const { services, currentServiceIndex } = this.data
    if (services.length > 0 && services[currentServiceIndex]) {
      this.setData({ totalPrice: String(services[currentServiceIndex].price) })
    }
  },

  // 立即支付
  async onSubmit() {
    if (!this.data.address) {
      wx.showToast({ title: '请选择收货地址', icon: 'none' })
      return
    }
    if (this.data.pickupTimeIndex < 0) {
      wx.showToast({ title: '请选择取件时间', icon: 'none' })
      return
    }

    const service = this.data.services[this.data.currentServiceIndex]
    if (!service) {
      wx.showToast({ title: '请选择服务项目', icon: 'none' })
      return
    }

    try {
      await request({
        url: '/api/order/create',
        method: 'POST',
        data: {
          service_id: service.id,
          address_id: this.data.address.id,
          shoe_type: this.data.shoeTypes[this.data.currentTypeIndex],
          brand: this.data.brand,
          images: this.data.images,
          pickup_time: this.data.pickupTimes[this.data.pickupTimeIndex],
          remark: this.data.remark,
        },
      })
      wx.showToast({ title: '下单成功', icon: 'success' })
      setTimeout(() => {
        wx.switchTab({ url: '/pages/order-list/order-list' })
      }, 1500)
    } catch (_e) {
      // request 内部已提示
    }
  },
})
