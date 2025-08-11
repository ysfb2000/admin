import dbConnect from '../../../lib/mongodb';
import OrderItem from '../../../models/OrderItem';
import Order from '../../../models/Order';
import Product from '../../../models/Product';

export async function GET() {
  try {
    await dbConnect();
    
    const orderItems = await OrderItem.find()
      .populate('orderId', 'orderNumber')
      .populate('productId', 'name description price')
      .sort({ createdAt: -1 });
    
    return new Response(JSON.stringify({
      success: true,
      data: orderItems,
      count: orderItems.length
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching order items:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to fetch order items',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    
    const body = await request.json();
    
    // Validate required fields
    const { orderId, productId, quantity, price } = body;
    
    if (!orderId || !productId || !quantity || !price) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Missing required fields: orderId, productId, quantity, and price are required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if order exists
    const order = await Order.findById(orderId);
    if (!order) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Order not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Product not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Create order item
    const orderItem = await OrderItem.create({
      orderId,
      productId,
      quantity,
      price
    });
    
    // Update order total amount
    const orderItems = await OrderItem.find({ orderId });
    const newTotal = orderItems.reduce((sum, item) => sum + item.totalAmount, 0);
    await Order.findByIdAndUpdate(orderId, { totalAmount: newTotal });
    
    // Populate the created order item
    const populatedOrderItem = await OrderItem.findById(orderItem._id)
      .populate('orderId', 'orderNumber')
      .populate('productId', 'name description price');
    
    return new Response(JSON.stringify({
      success: true,
      data: populatedOrderItem,
      message: 'Order item created successfully'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error creating order item:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = {};
      Object.keys(error.errors).forEach(key => {
        validationErrors[key] = error.errors[key].message;
      });
      return new Response(JSON.stringify({
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
        details: Object.values(error.errors).map(err => `${err.path}: ${err.message}`)
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to create order item',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
