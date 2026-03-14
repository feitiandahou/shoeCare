/// <reference path="./types/index.d.ts" />

interface IAppOption {
  globalData: {
    baseUrl?: string
    token?: string
    userInfo?: WechatMiniprogram.UserInfo | any
  }
  userInfoReadyCallback?: WechatMiniprogram.GetUserInfoSuccessCallback
}