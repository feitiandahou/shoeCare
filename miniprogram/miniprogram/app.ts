// app.ts
const BASE_URL = 'http://localhost:3000'

App<IAppOption>({
  globalData: {
    baseUrl: BASE_URL,
    token: '',
  },
  onLaunch() {
    const token = wx.getStorageSync('token')
    if (token) {
      this.globalData.token = token
    }

    wx.login({
      success: (res) => {
        if (res.code) {
          wx.request({
            url: `${BASE_URL}/api/user/login`,
            method: 'POST',
            data: { code: res.code },
            success: (response: any) => {
              if (response.data.code === 200) {
                const { token: newToken, userInfo } = response.data.data
                this.globalData.token = newToken
                this.globalData.userInfo = userInfo
                wx.setStorageSync('token', newToken)
                wx.setStorageSync('userInfo', userInfo)
              }
            },
          })
        }
      },
    })
  },
})