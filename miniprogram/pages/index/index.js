const db = wx.cloud.database();
const { DEFAULT_CATEGORIES } = require('../../utils/constants');

Page({
  data: {
    categories: [],
    activeCategory: '全部',
    products: [],
    loading: false
  },

  onLoad() {
    this.loadCategories();
    this.loadProducts();
  },

  onShow() {
    this.loadProducts();
  },

  onPullDownRefresh() {
    this.loadProducts().then(() => wx.stopPullDownRefresh());
  },

  async loadCategories() {
    try {
      const res = await db.collection('products')
        .field({ category: true })
        .get();
      const cats = [...new Set(res.data.map(p => p.category).filter(Boolean))];
      if (cats.length > 0) {
        this.setData({ categories: ['全部', ...cats] });
        return;
      }
    } catch (err) { /* ignore */ }
    this.setData({ categories: ['全部', ...DEFAULT_CATEGORIES] });
  },

  async loadProducts() {
    this.setData({ loading: true });
    try {
      const where = this.data.activeCategory === '全部'
        ? {}
        : { category: this.data.activeCategory };
      const res = await db.collection('products')
        .where(where)
        .orderBy('updateTime', 'desc')
        .get();
      this.setData({ products: res.data });
    } catch (err) {
      console.error('加载商品失败', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onCategoryTap(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ activeCategory: category });
    this.loadProducts();
  },

  onProductTap(e) {
    const product = e.detail.product;
    wx.navigateTo({
      url: '/pages/product-detail/product-detail?id=' + product._id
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
  },

  goToAdmin() {
    wx.navigateTo({ url: '/pages/admin/login/login' });
  }
});
