import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: [true, 'Order ID is required']
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product ID is required']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  totalAmount: {
    type: Number,
    min: [0, 'Total amount cannot be negative']
  }
}, {
  timestamps: true
});

// Calculate total amount before saving
OrderItemSchema.pre('save', function(next) {
  if (this.quantity && this.price) {
    this.totalAmount = this.quantity * this.price;
  }
  next();
});

// Ensure total amount is calculated on updates
OrderItemSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();
  if (update.quantity && update.price) {
    update.totalAmount = update.quantity * update.price;
  }
  next();
});

export default mongoose.models.OrderItem || mongoose.model('OrderItem', OrderItemSchema);
