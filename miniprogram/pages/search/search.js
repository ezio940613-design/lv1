const db = wx.cloud.database();

Page({
  data: {
    keyword: '',
    products: [],
    searched: false,
    loading: false
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  async onSearch() {
    const keyword = this.data.keyword.trim();
    if (!keyword) {
      wx.showToast({ title: '请输入搜索关键词', icon: 'none' });
      return;
    }

    this.setData({ loading: true, searched: true });
    try {
      // 云数据库不支持全文搜索，使用正则模糊匹配
      const res = await db.collection('products')
        .where({
          name: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        })
        .orderBy('updateTime', 'desc')
        .get();
      this.setData({ products: res.data });
    } catch (err) {
      console.error('搜索失败', err);
      wx.showToast({ title: '搜索失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onSearchConfirm(e) {
    this.onSearch();
  },

  onProductTap(e) {
    const product = e.detail.product;
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${product._id}`
    });
  },

  onAddToCart(e) {
    const product = e.detail.product;
    if (product.stock <= 0) {
      wx.showToast({ title: '库存不足', icon: 'none' });
      return;
    }
    let cart = wx.getStorageSync('cart') || [];
    const existIdx = cart.findIndex(item => item._id === product._id);
    if (existIdx >= 0) {
      if (cart[existIdx].quantity >= product.stock) {
        wx.showToast({ title: '已达库存上限', icon: 'none' });
        return;
      }
      cart[existIdx].quantity += 1;
    } else {
      cart.push({
        _id: product._id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
        stock: product.stock,
        quantity: 1
      });
    }
    wx.setStorageSync('cart', cart);
    wx.showToast({ title: '已加入购物车', icon: 'success' });
  }
});
