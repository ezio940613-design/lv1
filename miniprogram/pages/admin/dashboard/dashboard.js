const db = wx.cloud.database();

Page({
  data: {
    stats: {
      productCount: 0,
      orderCount: 0,
      pendingOrders: 0,
      lowStockCount: 0
    },
    loading: true
  },

  onLoad() {
    // 检查登录
    if (!wx.getStorageSync('adminAuth')) {
      wx.redirectTo({ url: '/pages/admin/login/login' });
      return;
    }
    this.loadStats();
  },

  onShow() {
    if (!wx.getStorageSync('adminAuth')) {
      wx.redirectTo({ url: '/pages/admin/login/login' });
      return;
    }
    this.loadStats();
  },

  async loadStats() {
    this.setData({ loading: true });
    try {
      const [productsRes, ordersRes, pendingRes, lowStockRes] = await Promise.all([
        db.collection('products').count(),
        db.collection('orders').count(),
        db.collection('orders').where({ status: 'pending' }).count(),
        db.collection('products').where({
          stock: db.command.lte(10)
        }).count()
      ]);

      this.setData({
        stats: {
          productCount: productsRes.total,
          orderCount: ordersRes.total,
          pendingOrders: pendingRes.total,
          lowStockCount: lowStockRes.total
        }
      });
    } catch (err) {
      console.error('加载统计数据失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  goToProducts() {
    wx.navigateTo({ url: '/pages/admin/products/products' });
  },

  goToOrders() {
    wx.navigateTo({ url: '/pages/admin/orders/orders' });
  },

  goToAddProduct() {
    wx.navigateTo({ url: '/pages/admin/product-edit/product-edit' });
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定退出管理后台吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('adminAuth');
          const app = getApp();
          app.globalData.isAdmin = false;
          wx.redirectTo({ url: '/pages/index/index' });
        }
      }
    });
  }
});
