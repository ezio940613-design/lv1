const db = wx.cloud.database();
const { ORDER_STATUS, ORDER_STATUS_TEXT, ORDER_STATUS_TAG } = require('../../../utils/constants');

Page({
  data: {
    orders: [],
    activeStatus: 'all',
    statusFilters: [
      { value: 'all', label: '全部' },
      { value: ORDER_STATUS.PENDING, label: '待确认' },
      { value: ORDER_STATUS.CONFIRMED, label: '已确认' },
      { value: ORDER_STATUS.SHIPPED, label: '已发货' },
      { value: ORDER_STATUS.COMPLETED, label: '已完成' }
    ],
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
    this.loadOrders();
  },

  async loadOrders() {
    this.setData({ loading: true });
    try {
      let query = db.collection('orders');
      if (this.data.activeStatus !== 'all') {
        query = query.where({ status: this.data.activeStatus });
      }
      query = query.orderBy('createTime', 'desc');

      const res = await query.get();
      this.setData({
        orders: res.data.map(order => ({
          ...order,
          statusText: ORDER_STATUS_TEXT[order.status] || order.status,
          statusTag: ORDER_STATUS_TAG[order.status] || ''
        }))
      });
    } catch (err) {
      console.error('加载订单失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  onStatusFilter(e) {
    this.setData({ activeStatus: e.currentTarget.dataset.status });
    this.loadOrders();
  },

  onOrderTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/admin/order-detail/order-detail?id=${id}` });
  },

  goBack() {
    wx.redirectTo({ url: '/pages/admin/dashboard/dashboard' });
  }
});
