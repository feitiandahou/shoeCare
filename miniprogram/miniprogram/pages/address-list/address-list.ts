// address-list.ts
import { request } from '../../utils/util'

Page({
  data: {
    addresses: [] as any[],
    selectMode: false,
  },

  onLoad(options: any) {
    if (options.select === '1') {
      this.setData({ selectMode: true })
    }
  },

  onShow() {
    this.loadAddresses()
  },

  async loadAddresses() {
    try {
      const data = await request({ url: '/api/address/list' })
      this.setData({ addresses: data || [] })
    } catch (_e) {
      this.setData({ addresses: [] })
    }
  },

  onAddressTap(e: any) {
    if (this.data.selectMode) {
      const { index } = e.currentTarget.dataset
      const address = this.data.addresses[index]
      wx.setStorageSync('selectedAddress', address)
      wx.navigateBack()
    }
  },

  onEditAddress(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/address-edit/address-edit?id=${id}` })
  },

  onAddAddress() {
    wx.navigateTo({ url: '/pages/address-edit/address-edit' })
  },

  async onDeleteAddress(e: any) {
    const { id } = e.currentTarget.dataset
    wx.showModal({
      title: '提示',
      content: '确定删除该地址吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await request({ url: '/api/address/delete', method: 'DELETE', data: { id } })
            wx.showToast({ title: '已删除', icon: 'success' })
            this.loadAddresses()
          } catch (_e) {
            // handled
          }
        }
      },
    })
  },
})
