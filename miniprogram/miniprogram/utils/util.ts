export const formatTime = (date: Date) => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return (
    [year, month, day].map(formatNumber).join('/') +
    ' ' +
    [hour, minute, second].map(formatNumber).join(':')
  )
}

const formatNumber = (n: number) => {
  const s = n.toString()
  return s[1] ? s : '0' + s
}

const BASE_URL = 'http://localhost:3000'

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  showLoading?: boolean
}

export const request = (options: RequestOptions): Promise<any> => {
  const { url, method = 'GET', data, showLoading = true } = options
  const token = wx.getStorageSync('token') || ''

  if (showLoading) {
    wx.showLoading({ title: '加载中...' })
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
      success: (res: any) => {
        if (showLoading) wx.hideLoading()
        if (res.data.code === 200) {
          resolve(res.data.data)
        } else if (res.data.code === 401) {
          wx.removeStorageSync('token')
          wx.showToast({ title: '请重新登录', icon: 'none' })
          reject(res.data)
        } else {
          wx.showToast({ title: res.data.message || '请求失败', icon: 'none' })
          reject(res.data)
        }
      },
      fail: (err) => {
        if (showLoading) wx.hideLoading()
        wx.showToast({ title: '网络错误', icon: 'none' })
        reject(err)
      },
    })
  })
}

// 状态映射
export const ORDER_STATUS: Record<number, string> = {
  0: '待支付',
  1: '待取鞋',
  2: '洗护中',
  3: '待送回',
  4: '已完成',
}

export const ORDER_STATUS_COLOR: Record<number, string> = {
  0: '#e54d42',
  1: '#f37b1d',
  2: '#4A90D9',
  3: '#39b54a',
  4: '#999',
}
