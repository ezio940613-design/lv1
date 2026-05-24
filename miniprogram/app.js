App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'your-env-id',
        traceUser: true,
      });
    }

    // 检查管理员登录状态
    const adminAuth = wx.getStorageSync('adminAuth');
    this.globalData.isAdmin = !!adminAuth;
  },

  globalData: {
    isAdmin: false,
    categories: ['食品', '日用品', '电子产品', '服装', '其他'],
    orderStatusMap: {
      pending: '待确认',
      confirmed: '已确认',
      shipped: '已发货',
      completed: '已完成',
      cancelled: '已取消'
    }
  }
});
