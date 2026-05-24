const db = wx.cloud.database();
const { DEFAULT_CATEGORIES } = require('../../../utils/constants');

Page({
  data: {
    isEdit: false,
    productId: null,
    categories: DEFAULT_CATEGORIES,
    form: {
      name: '',
      category: '',
      price: '',
      stock: '',
      unit: '个',
      description: '',
      image: ''
    },
    imageTempPath: '',
    saving: false
  },

  onLoad(options) {
    if (!wx.getStorageSync('adminAuth')) {
      wx.redirectTo({ url: '/pages/admin/login/login' });
      return;
    }
    this.loadCategories();
    if (options.id) {
      this.setData({ isEdit: true, productId: options.id });
      this.loadProduct(options.id);
    }
  },

  async loadCategories() {
    try {
      const res = await db.collection('products')
        .field({ category: true })
        .get();
      const cats = [...new Set(res.data.map(p => p.category).filter(Boolean))];
      if (cats.length > 0) {
        this.setData({ categories: cats });
        return;
      }
    } catch (err) { /* ignore */ }
    this.setData({ categories: DEFAULT_CATEGORIES });
  },

  async loadProduct(id) {
    try {
      const res = await db.collection('products').doc(id).get();
      if (res.data) {
        const p = res.data;
        this.setData({
          form: {
            name: p.name,
            category: p.category,
            price: String(p.price),
            stock: String(p.stock),
            unit: p.unit,
            description: p.description || '',
            image: p.image || ''
          }
        });
      }
    } catch (err) {
      console.error('加载商品失败', err);
      wx.showToast({ title: '商品不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  onNameInput(e) { this.setData({ 'form.name': e.detail.value }); },
  onCategoryInput(e) { this.setData({ 'form.category': e.detail.value }); },
  onCategoryChipTap(e) { this.setData({ 'form.category': e.currentTarget.dataset.cat }); },
  onPriceInput(e) { this.setData({ 'form.price': e.detail.value }); },
  onStockInput(e) { this.setData({ 'form.stock': e.detail.value }); },
  onUnitInput(e) { this.setData({ 'form.unit': e.detail.value }); },
  onDescInput(e) { this.setData({ 'form.description': e.detail.value }); },

  onChooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ imageTempPath: res.tempFiles[0].tempFilePath });
      }
    });
  },

  onRemoveImage() {
    this.setData({ 'form.image': '', imageTempPath: '' });
  },

  async onSave() {
    const { form, isEdit, productId, imageTempPath } = this.data;

    if (!form.name.trim()) {
      wx.showToast({ title: '请输入商品名称', icon: 'none' });
      return;
    }
    if (!form.category.trim()) {
      wx.showToast({ title: '请输入或选择分类', icon: 'none' });
      return;
    }
    const priceVal = parseFloat(form.price);
    if (isNaN(priceVal) || priceVal <= 0) {
      wx.showToast({ title: '请输入有效价格', icon: 'none' });
      return;
    }
    const stockVal = parseInt(form.stock);
    if (isNaN(stockVal) || stockVal < 0) {
      wx.showToast({ title: '请输入有效库存数量', icon: 'none' });
      return;
    }

    this.setData({ saving: true });

    try {
      let imageFileId = form.image || '';

      if (imageTempPath) {
        wx.showLoading({ title: '上传图片...' });
        const cloudPath = 'products/' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg';
        const uploadRes = await wx.cloud.uploadFile({ cloudPath, filePath: imageTempPath });
        imageFileId = uploadRes.fileID;
        wx.hideLoading();
      }

      const productData = {
        name: form.name.trim(),
        category: form.category.trim(),
        price: priceVal,
        stock: stockVal,
        unit: form.unit.trim() || '个',
        description: form.description.trim(),
        image: imageFileId,
        updateTime: new Date()
      };

      if (isEdit) {
        await db.collection('products').doc(productId).update({ data: productData });
      } else {
        productData.createTime = new Date();
        await db.collection('products').add({ data: productData });
      }

      wx.showToast({ title: isEdit ? '已更新' : '已添加', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 1000);
    } catch (err) {
      console.error('保存失败', err);
      // 显示具体错误信息，方便定位问题
      const errMsg = err.errMsg || err.message || '未知错误';
      wx.showToast({ title: '保存失败: ' + errMsg, icon: 'none', duration: 4000 });
    } finally {
      this.setData({ saving: false });
    }
  }
});
