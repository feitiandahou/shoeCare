// address-edit.ts
import { request } from '../../utils/util'

Page({
  data: {
    id: 0,
    contact_name: '',
    phone: '',
    province: '',
    city: '',
    detail_address: '',
    is_default: false,
    isEdit: false,
  },

  onLoad(options: any) {
    if (options.id) {
      this.setData({ id: Number(options.id), isEdit: true })
      this.loadAddress(Number(options.id))
    }
  },

  async loadAddress(id: number) {
    try {
      const list = await request({ url: '/api/address/list' })
      const addr = (list || []).find((a: any) => a.id === id)
      if (addr) {
        this.setData({
          contact_name: addr.contact_name,
          phone: addr.phone,
          province: addr.province,
          city: addr.city,
          detail_address: addr.detail_address,
          is_default: addr.is_default,
        })
      }
    } catch (_e) {
      // ignored
    }
  },

  onInput(e: any) {
    const { field } = e.currentTarget.dataset
    this.setData({ [field]: e.detail.value } as any)
  },

  onSwitchDefault(e: any) {
    this.setData({ is_default: e.detail.value })
  },

  onRegionChange(e: any) {
    const [province, city] = e.detail.value
    this.setData({ province, city })
  },

  async onSave() {
    const { contact_name, phone, province, city, detail_address, is_default, isEdit, id } = this.data

    if (!contact_name.trim()) {
      wx.showToast({ title: '请输入联系人', icon: 'none' })
      return
    }
    if (!phone.trim()) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!detail_address.trim()) {
      wx.showToast({ title: '请输入详细地址', icon: 'none' })
      return
    }

    const data = { contact_name, phone, province, city, detail_address, is_default }
    try {
      if (isEdit) {
        await request({ url: '/api/address/update', method: 'PUT', data: { ...data, id } })
      } else {
        await request({ url: '/api/address/create', method: 'POST', data })
      }
      wx.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1000)
    } catch (_e) {
      // handled
    }
  },
})
