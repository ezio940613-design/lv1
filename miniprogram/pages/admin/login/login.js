const db = wx.cloud.database();
const { ADMIN_CONFIG_ID } = require('../../../utils/constants');

Page({
  data: {
    password: '',
    loading: false
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  async onLogin() {
    const password = this.data.password.trim();
    if (!password) {
      wx.showToast({ title: '请输入密码', icon: 'none' });
      return;
    }

    this.setData({ loading: true });
    try {
      const res = await db.collection('config').doc(ADMIN_CONFIG_ID).get();
      const config = res.data;
      if (config && config.password === password) {
        // 登录成功
        wx.setStorageSync('adminAuth', true);
        const app = getApp();
        app.globalData.isAdmin = true;
        wx.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(() => {
          wx.redirectTo({ url: '/pages/admin/dashboard/dashboard' });
        }, 800);
      } else {
        wx.showToast({ title: '密码错误', icon: 'none' });
      }
    } catch (err) {
      console.error('登录验证失败', err);
      // 如果 config 集合不存在，尝试用默认密码
      if (password === 'admin123') {
        wx.setStorageSync('adminAuth', true);
        const app = getApp();
        app.globalData.isAdmin = true;
        wx.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(() => {
          wx.redirectTo({ url: '/pages/admin/dashboard/dashboard' });
        }, 800);
      } else {
        wx.showToast({ title: '密码错误', icon: 'none' });
      }
    } finally {
      this.setData({ loading: false });
    }
  },

  onBack() {
    wx.navigateBack();
  }
});
