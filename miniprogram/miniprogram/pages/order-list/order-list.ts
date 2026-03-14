// order-list.ts
import { request, ORDER_STATUS, ORDER_STATUS_COLOR, formatTime } from '../../utils/util'

Page({
  data: {
    tabs: [
      { label: '全部', status: '' },
      { label: '待付款', status: '0' },
      { label: '洗护中', status: '2' },
      { label: '待收货', status: '3' },
    ],
    currentTab: 0,
    orders: [] as any[],
    statusMap: ORDER_STATUS,
    statusColorMap: ORDER_STATUS_COLOR,
  },

  onLoad() {
    this.loadOrders()
  },

  onShow() {
    this.loadOrders()
  },

  onPullDownRefresh() {
    this.loadOrders()
    wx.stopPullDownRefresh()
  },

  onTabTap(e: any) {
    const { index } = e.currentTarget.dataset
    this.setData({ currentTab: index })
    this.loadOrders()
  },

  async loadOrders() {
    const tab = this.data.tabs[this.data.currentTab]
    const statusParam = tab.status !== '' ? `?status=${tab.status}` : ''
    try {
      const data = await request({ url: `/api/order/list${statusParam}` })
      const orders = (data || []).map((o: any) => ({
        ...o,
        statusText: ORDER_STATUS[o.status] || '未知',
        statusColor: ORDER_STATUS_COLOR[o.status] || '#999',
        createdTime: formatTime(new Date(o.created_at || o.createdAt)),
        serviceName: o.Service?.name || '洗护服务',
      }))
      this.setData({ orders })
    } catch (_e) {
      this.setData({ orders: [] })
    }
  },

  async onCancelOrder(e: any) {
    const { id } = e.currentTarget.dataset
    wx.showModal({
      title: '提示',
      content: '确定取消该订单吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await request({
              url: '/api/order/update-status',
              method: 'PUT',
              data: { id, status: -1 },
            })
            wx.showToast({ title: '已取消', icon: 'success' })
            this.loadOrders()
          } catch (_e) {
            // handled
          }
        }
      },
    })
  },

  async onConfirmReceive(e: any) {
    const { id } = e.currentTarget.dataset
    try {
      await request({
        url: '/api/order/update-status',
        method: 'PUT',
        data: { id, status: 4 },
      })
      wx.showToast({ title: '已确认收货', icon: 'success' })
      this.loadOrders()
    } catch (_e) {
      // handled
    }
  },

  onOrderDetail(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/order-booking/order-booking?orderId=${id}` })
  },
})
