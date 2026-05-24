const db = wx.cloud.database();

Page({
  data: {
    product: null,
    quantity: 1,
    loading: true
  },

  onLoad(options) {
    if (options.id) {
      this.loadProduct(options.id);
    }
  },

  async loadProduct(id) {
    try {
      const res = await db.collection('products').doc(id).get();
      if (res.data) {
        this.setData({ product: res.data });
      }
      wx.setNavigationBarTitle({ title: res.data.name || '商品详情' });
    } catch (err) {
      console.error('加载商品失败', err);
      wx.showToast({ title: '商品不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    } finally {
      this.setData({ loading: false });
    }
  },

  onMinus() {
    if (this.data.quantity > 1) {
      this.setData({ quantity: this.data.quantity - 1 });
    }
  },

  onPlus() {
    const product = this.data.product;
    if (this.data.quantity < product.stock) {
      this.setData({ quantity: this.data.quantity + 1 });
    } else {
      wx.showToast({ title: '已达库存上限', icon: 'none' });
    }
  },

  onInputQuantity(e) {
    const val = parseInt(e.detail.value) || 1;
    const max = this.data.product.stock;
    this.setData({ quantity: Math.min(Math.max(val, 1), max) });
  },

  onAddToCart() {
    const product = this.data.product;
    if (product.stock <= 0) {
      wx.showToast({ title: '库存不足', icon: 'none' });
      return;
    }

    let cart = wx.getStorageSync('cart') || [];
    const existIdx = cart.findIndex(item => item._id === product._id);
    const qty = this.data.quantity;

    if (existIdx >= 0) {
      if (cart[existIdx].quantity + qty > product.stock) {
        wx.showToast({ title: '超过库存上限', icon: 'none' });
        return;
      }
      cart[existIdx].quantity += qty;
    } else {
      cart.push({
        _id: product._id,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
        stock: product.stock,
        quantity: qty
      });
    }
    wx.setStorageSync('cart', cart);
    wx.showToast({ title: '已加入购物车', icon: 'success' });
  },

  onBuyNow() {
    this.onAddToCart();
    wx.switchTab({ url: '/pages/cart/cart' });
  }
});
