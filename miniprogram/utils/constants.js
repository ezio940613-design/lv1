const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  SHIPPED: 'shipped',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

const ORDER_STATUS_TEXT = {
  pending: '待确认',
  confirmed: '已确认',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消'
};

const ORDER_STATUS_TAG = {
  pending: 'tag-pending',
  confirmed: 'tag-confirmed',
  shipped: 'tag-shipped',
  completed: 'tag-completed',
  cancelled: 'tag-cancelled'
};

const DEFAULT_CATEGORIES = ['食品', '日用品', '电子产品', '服装', '其他'];

const ADMIN_CONFIG_ID = 'admin_config';

module.exports = {
  ORDER_STATUS,
  ORDER_STATUS_TEXT,
  ORDER_STATUS_TAG,
  DEFAULT_CATEGORIES,
  ADMIN_CONFIG_ID
};
