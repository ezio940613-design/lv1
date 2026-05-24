const db = wx.cloud.database();
const { ORDER_STATUS_TEXT, ORDER_STATUS_TAG } = require('../../utils/constants');

Page({
  data: {
    phone: '',
    orders: [],
    searched: false,
    loading: false
  },

  onLoad() {
    // 获取上一次搜索的手机号
    const lastPhone = wx.getStorageSync('lastSearchPhone') || '';
    if (lastPhone) {
      this.setData({ phone: lastPhone });
      this.searchOrders();
    }
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value });
  },

  async searchOrders() {
    const phone = this.data.phone.trim();
    if (!phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
      return;
    }

    wx.setStorageSync('lastSearchPhone', phone);
    this.setData({ loading: true, searched: true });

    try {
      const res = await db.collection('orders')
        .where({ customerPhone: phone })
        .orderBy('createTime', 'desc')
        .get();

      this.setData({
        orders: res.data.map(order => ({
          ...order,
          statusText: ORDER_STATUS_TEXT[order.status] || order.status,
          statusTag: ORDER_STATUS_TAG[order.status] || ''
        }))
      });
    } catch (err) {
      console.error('查询订单失败', err);
      wx.showToast({ title: '查询失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onSearchConfirm() {
    this.searchOrders();
  },

  onOrderTap(e) {
    const order = e.currentTarget.dataset.order;
    wx.showModal({
      title: '订单详情',
      content: `订单号: ${order._id}\n状态: ${order.statusText}\n商品: ${order.items.map(i => `${i.name}x${i.quantity}`).join('、')}\n金额: Y${order.totalAmount.toFixed(2)}\n时间: ${this.formatTime(order.createTime)}${order.remark ? '\n备注: ' + order.remark : ''}`,
      showCancel: false
    });
  },

  formatTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
});
