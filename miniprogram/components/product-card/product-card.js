Component({
  properties: {
    product: {
      type: Object,
      value: {}
    },
    showCartBtn: {
      type: Boolean,
      value: true
    }
  },

  methods: {
    onTap() {
      this.triggerEvent('tap', { product: this.data.product });
    },

    onAddToCart() {
      this.triggerEvent('addtocart', { product: this.data.product });
    }
  }
});
