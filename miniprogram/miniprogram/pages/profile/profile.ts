// profile.ts
Page({
  data: {
    userInfo: {
      nickname: '微信用户',
      avatar_url: '',
      level: '普通会员',
    },
    stats: [
      { label: '我的积分', value: '0' },
      { label: '优惠券', value: '0' },
      { label: '余额', value: '0.00' },
    ],
    menuList: [
      { icon: '📍', title: '我的地址', url: '/pages/address-list/address-list' },
      { icon: '⭐', title: '我的评价', url: '' },
      { icon: '💬', title: '联系客服', url: '' },
      { icon: 'ℹ️', title: '关于我们', url: '' },
    ],
  },

  onShow() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({
        'userInfo.nickname': userInfo.nickname || '微信用户',
        'userInfo.avatar_url': userInfo.avatar_url || userInfo.avatarUrl || '',
      })
    }
  },

  onMenuTap(e: any) {
    const { url } = e.currentTarget.dataset
    if (url) {
      wx.navigateTo({ url })
    } else {
      wx.showToast({ title: '功能开发中', icon: 'none' })
    }
  },

  onContactService() {
    wx.showToast({ title: '客服功能开发中', icon: 'none' })
  },
})
