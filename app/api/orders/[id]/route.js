import dbConnect from '../../../../lib/mongodb';
import Order from '../../../../models/Order';
import OrderItem from '../../../../models/OrderItem';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    
    const order = await Order.findById(id).populate('userId', 'username email');
    
    if (!order) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Order not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Get order items with product details
    const orderItems = await OrderItem.find({ orderId: id }).populate('productId', 'name description');
    
    return new Response(JSON.stringify({
      success: true,
      data: {
        order,
        items: orderItems
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to fetch order details',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    const body = await request.json();
    
    // Don't allow updating certain fields
    const { userId, orderNumber, ...updateData } = body;
    
    const order = await Order.findByIdAndUpdate(
      id,
      { ...updateData },
      { new: true, runValidators: true }
    ).populate('userId', 'username email');
    
    if (!order) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Order not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      success: true,
      data: order,
      message: 'Order updated successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error updating order:', error);
    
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
      message: 'Failed to update order',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    
    // Delete order items first
    await OrderItem.deleteMany({ orderId: id });
    
    // Delete order
    const order = await Order.findByIdAndDelete(id);
    
    if (!order) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Order not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      success: true,
      message: 'Order and all associated items deleted successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error deleting order:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to delete order',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
