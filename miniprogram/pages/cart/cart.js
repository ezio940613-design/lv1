Page({
  data: {
    cart: [],
    totalAmount: '',
    isEmpty: true
  },

  onShow() {
    this.loadCart();
  },

  loadCart() {
    const cart = wx.getStorageSync('cart') || [];
    const isEmpty = cart.length === 0;
    let totalAmount = 0;
    const processed = cart.map(item => {
      const subtotal = item.price * item.quantity;
      totalAmount += subtotal;
      return {
        ...item,
        subtotal: 'Y' + subtotal.toFixed(2)
      };
    });
    this.setData({
      cart: processed,
      totalAmount: 'Y' + totalAmount.toFixed(2),
      isEmpty
    });
  },

  onQuantityChange(e) {
    const idx = e.currentTarget.dataset.index;
    const action = e.currentTarget.dataset.action;
    let cart = wx.getStorageSync('cart') || [];

    if (action === 'minus') {
      if (cart[idx].quantity > 1) {
        cart[idx].quantity -= 1;
      } else {
        wx.showModal({
          title: '删除商品',
          content: '确定从购物车中移除此商品吗？',
          success: (res) => {
            if (res.confirm) {
              cart.splice(idx, 1);
              wx.setStorageSync('cart', cart);
              this.loadCart();
            }
          }
        });
        return;
      }
    } else if (action === 'plus') {
      if (cart[idx].quantity >= cart[idx].stock) {
        wx.showToast({ title: '已达库存上限', icon: 'none' });
        return;
      }
      cart[idx].quantity += 1;
    }

    wx.setStorageSync('cart', cart);
    this.loadCart();
  },

  onRemoveItem(e) {
    const idx = e.currentTarget.dataset.index;
    let cart = wx.getStorageSync('cart') || [];
    cart.splice(idx, 1);
    wx.setStorageSync('cart', cart);
    this.loadCart();
    wx.showToast({ title: '已移除', icon: 'none' });
  },

  onClearCart() {
    if (this.data.isEmpty) return;
    wx.showModal({
      title: '清空购物车',
      content: '确定要清空购物车吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('cart');
          this.loadCart();
        }
      }
    });
  },

  onSubmit() {
    if (this.data.isEmpty) return;
    const cart = wx.getStorageSync('cart') || [];
    for (const item of cart) {
      if (item.quantity > item.stock) {
        wx.showToast({
          title: '"' + item.name + '" 库存不足',
          icon: 'none'
        });
        return;
      }
    }
    wx.navigateTo({ url: '/pages/order-submit/order-submit' });
  }
});
