const db = wx.cloud.database();

Page({
  data: {
    products: [],
    loading: false
  },

  onLoad() {
    if (!wx.getStorageSync('adminAuth')) {
      wx.redirectTo({ url: '/pages/admin/login/login' });
      return;
    }
  },

  onShow() {
    if (!wx.getStorageSync('adminAuth')) {
      wx.redirectTo({ url: '/pages/admin/login/login' });
      return;
    }
    this.loadProducts();
  },

  async loadProducts() {
    this.setData({ loading: true });
    try {
      const res = await db.collection('products')
        .orderBy('updateTime', 'desc')
        .get();
      this.setData({ products: res.data });
    } catch (err) {
      console.error('加载商品失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  onAdd() {
    wx.navigateTo({ url: '/pages/admin/product-edit/product-edit' });
  },

  onEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/admin/product-edit/product-edit?id=${id}` });
  },

  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    const name = e.currentTarget.dataset.name;
    wx.showModal({
      title: '删除商品',
      content: `确定删除"${name}"吗？此操作不可恢复。`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await db.collection('products').doc(id).remove();
            wx.showToast({ title: '已删除', icon: 'success' });
            this.loadProducts();
          } catch (err) {
            console.error('删除失败', err);
            wx.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  },

  goBack() {
    wx.redirectTo({ url: '/pages/admin/dashboard/dashboard' });
  }
});
