const db = wx.cloud.database();

Page({
  data: {
    cart: [],
    totalAmount: '',
    customerName: '',
    customerPhone: '',
    remark: ''
  },

  onLoad() {
    const cart = wx.getStorageSync('cart') || [];
    if (cart.length === 0) {
      wx.showToast({ title: '购物车为空', icon: 'none' });
      setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 1500);
      return;
    }
    let totalAmount = 0;
    const processed = cart.map(item => {
      const subtotal = item.price * item.quantity;
      totalAmount += subtotal;
      return {
        ...item,
        priceText: 'Y' + item.price + '/' + item.unit + ' x ' + item.quantity,
        subtotal: 'Y' + subtotal.toFixed(2)
      };
    });
    this.setData({
      cart: processed,
      totalAmount: 'Y' + totalAmount.toFixed(2)
    });
  },

  onNameInput(e) {
    this.setData({ customerName: e.detail.value });
  },

  onPhoneInput(e) {
    this.setData({ customerPhone: e.detail.value });
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  async onSubmit() {
    const { customerName, customerPhone, cart, totalAmount, remark } = this.data;

    if (!customerName.trim()) {
      wx.showToast({ title: '请输入您的姓名', icon: 'none' });
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(customerPhone.trim())) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    for (const item of cart) {
      try {
        const res = await db.collection('products').doc(item._id).get();
        if (!res.data || res.data.stock < item.quantity) {
          wx.showToast({
            title: '"' + item.name + '" 库存不足',
            icon: 'none'
          });
          return;
        }
      } catch (err) {
        wx.showToast({ title: '提交失败，请重试', icon: 'none' });
        return;
      }
    }

    wx.showLoading({ title: '提交中...' });

    try {
      for (const item of cart) {
        await db.collection('products').doc(item._id).update({
          data: {
            stock: db.command.inc(-item.quantity),
            updateTime: new Date()
          }
        });
      }

      const rawAmount = parseFloat(totalAmount.replace('Y', ''));
      const orderData = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: cart.map(item => ({
          productId: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          unit: item.unit
        })),
        totalAmount: rawAmount,
        status: 'pending',
        remark: remark.trim(),
        createTime: new Date(),
        updateTime: new Date()
      };

      const res = await db.collection('orders').add({ data: orderData });

      wx.hideLoading();
      wx.removeStorageSync('cart');

      wx.showModal({
        title: '下单成功',
        content: '订单号: ' + res._id + '\n\n可通过"我的"页面凭手机号查询订单状态',
        showCancel: false,
        success: () => {
          wx.switchTab({ url: '/pages/my-orders/my-orders' });
        }
      });
    } catch (err) {
      wx.hideLoading();
      console.error('提交订单失败', err);
      wx.showToast({ title: '提交失败，请重试', icon: 'none' });
    }
  }
});
