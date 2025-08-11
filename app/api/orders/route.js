import dbConnect from '../../../lib/mongodb';
import Order from '../../../models/Order';
import User from '../../../models/User';

export async function GET() {
  try {
    await dbConnect();
    
    const orders = await Order.find()
      .populate('userId', 'username email')
      .sort({ createdAt: -1 });
    
    // Populate order items for each order
    const OrderItem = (await import('../../../models/OrderItem')).default;
    const Product = (await import('../../../models/Product')).default;
    
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const orderItems = await OrderItem.find({ orderId: order._id })
          .populate('productId', 'name price');
        
        return {
          ...order.toObject(),
          items: orderItems
        };
      })
    );
    
    return new Response(JSON.stringify({
      success: true,
      data: ordersWithItems,
      count: ordersWithItems.length
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to fetch orders',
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
    const { userId, totalAmount, deliveryAddress, items, notes } = body;
    
    console.log('Received order data:', { userId, totalAmount, deliveryAddress, items, notes }); // Debug log
    
    if (!userId || totalAmount === undefined || totalAmount === null || totalAmount <= 0 || !deliveryAddress || !items || !Array.isArray(items) || items.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Missing required fields: userId, totalAmount (must be > 0), deliveryAddress, and items array are required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Validate delivery address
    const { street, city, state, zipCode, country } = deliveryAddress;
    if (!street || !city || !state || !zipCode) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Missing required delivery address fields: street, city, state, and zipCode are required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return new Response(JSON.stringify({
        success: false,
        message: 'User not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Create order
    console.log('Creating order with data:', { userId, totalAmount, deliveryAddress, notes: notes || '' }); // Debug log
    
    const order = await Order.create({
      userId,
      totalAmount,
      deliveryAddress,
      notes: notes || ''
    });
    
    console.log('Order created successfully:', order); // Debug log
    
    // Create order items
    const OrderItem = (await import('../../../models/OrderItem')).default;
    const orderItems = await Promise.all(
      items.map(item => 
        OrderItem.create({
          orderId: order._id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        })
      )
    );
    
    // Populate order with user info and items
    const populatedOrder = await Order.findById(order._id).populate('userId', 'username email');
    const populatedItems = await OrderItem.find({ orderId: order._id }).populate('productId', 'name price');
    
    return new Response(JSON.stringify({
      success: true,
      data: {
        order: populatedOrder,
        items: populatedItems
      },
      message: 'Order created successfully'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error creating order:', error);
    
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
      message: 'Failed to create order',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
