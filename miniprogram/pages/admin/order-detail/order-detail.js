const db = wx.cloud.database();
const { ORDER_STATUS, ORDER_STATUS_TEXT, ORDER_STATUS_TAG } = require('../../../utils/constants');

Page({
  data: {
    order: null,
    statusActions: [],
    updating: false
  },

  onLoad(options) {
    if (!wx.getStorageSync('adminAuth')) {
      wx.redirectTo({ url: '/pages/admin/login/login' });
      return;
    }
    if (options.id) {
      this.loadOrder(options.id);
    }
  },

  formatOrderItems(items) {
    return items.map(item => ({
      ...item,
      priceText: 'Y' + item.price + '/' + item.unit + ' x ' + item.quantity,
      subtotal: 'Y' + (item.price * item.quantity).toFixed(2)
    }));
  },

  async loadOrder(id) {
    try {
      const res = await db.collection('orders').doc(id).get();
      if (res.data) {
        const order = res.data;
        order.statusText = ORDER_STATUS_TEXT[order.status] || order.status;
        order.statusTag = ORDER_STATUS_TAG[order.status] || '';
        order.items = this.formatOrderItems(order.items);
        order.totalAmountText = 'Y' + order.totalAmount.toFixed(2);
        this.setData({ order });
        this.buildStatusActions(order.status);
      }
    } catch (err) {
      console.error('加载订单失败', err);
      wx.showToast({ title: '订单不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  buildStatusActions(currentStatus) {
    const actions = [];
    switch (currentStatus) {
      case ORDER_STATUS.PENDING:
        actions.push({ status: ORDER_STATUS.CONFIRMED, label: '确认订单', cls: 'btn-confirm' });
        actions.push({ status: ORDER_STATUS.CANCELLED, label: '取消订单', cls: 'btn-cancel' });
        break;
      case ORDER_STATUS.CONFIRMED:
        actions.push({ status: ORDER_STATUS.SHIPPED, label: '标记发货', cls: 'btn-ship' });
        break;
      case ORDER_STATUS.SHIPPED:
        actions.push({ status: ORDER_STATUS.COMPLETED, label: '确认完成', cls: 'btn-complete' });
        break;
    }
    this.setData({ statusActions: actions });
  },

  async onStatusChange(e) {
    const newStatus = e.currentTarget.dataset.status;
    const label = e.currentTarget.dataset.label;
    const order = this.data.order;

    wx.showModal({
      title: '确认操作',
      content: '确定将此订单"' + label + '"吗？',
      success: async (res) => {
        if (!res.confirm) return;

        this.setData({ updating: true });
        try {
          await db.collection('orders').doc(order._id).update({
            data: {
              status: newStatus,
              updateTime: new Date()
            }
          });

          if (newStatus === ORDER_STATUS.CANCELLED) {
            for (const item of order.items) {
              await db.collection('products').doc(item.productId).update({
                data: {
                  stock: db.command.inc(item.quantity),
                  updateTime: new Date()
                }
              });
            }
            wx.showToast({ title: '已取消并恢复库存', icon: 'success' });
          } else {
            wx.showToast({ title: '已更新', icon: 'success' });
          }

          setTimeout(() => wx.navigateBack(), 1000);
        } catch (err) {
          console.error('更新失败', err);
          wx.showToast({ title: '操作失败', icon: 'none' });
        } finally {
          this.setData({ updating: false });
        }
      }
    });
  }
});
